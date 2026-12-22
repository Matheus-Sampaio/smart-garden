use crate::{Arbiter, Event, Interlock, Phase, Plant, Rejected};

/// A snapshot of the counters and the latch. A pending or running dose is never restored.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Record {
    pub charged: u32,
    pub starts: u32,
    pub locked: bool,
}

impl Record {
    pub const ENCODED_LEN: usize = 13;

    /// Provision only when commissioning new storage, never as a boot fallback.
    pub const INITIAL: Self = Self {
        charged: 0,
        starts: 0,
        locked: true,
    };

    pub fn encode(self) -> [u8; Self::ENCODED_LEN] {
        let mut bytes = [0; Self::ENCODED_LEN];
        bytes[..4].copy_from_slice(b"SGR\x01");
        bytes[4..8].copy_from_slice(&self.charged.to_le_bytes());
        bytes[8..12].copy_from_slice(&self.starts.to_le_bytes());
        bytes[12] = u8::from(self.locked);
        bytes
    }

    pub fn decode(bytes: &[u8]) -> Option<Self> {
        let [b'S', b'G', b'R', 1, c0, c1, c2, c3, s0, s1, s2, s3, latch] = *bytes else {
            return None;
        };
        let charged = u32::from_le_bytes([c0, c1, c2, c3]);
        let starts = u32::from_le_bytes([s0, s1, s2, s3]);
        if starts > charged || latch > 1 {
            return None;
        }
        Some(Self {
            charged,
            starts,
            locked: latch == 1,
        })
    }
}

pub trait Store {
    type Error;

    /// Missing, malformed or ambiguous state must return an error.
    fn load(&mut self) -> Result<Record, Self::Error>;

    /// Return success only once the record can survive a restart.
    /// A failed write may have committed; the controller will stop using this session.
    fn save(&mut self, record: Record) -> Result<(), Self::Error>;
}

pub trait PumpOutput {
    /// Select the only allowed pump, or cut all pumps when None.
    /// Hardware must enforce this contract, including at boot and on power loss.
    fn select(&mut self, pump: Option<Plant>);
}

#[derive(Debug, Eq, PartialEq)]
pub enum Error<E> {
    Storage(E),
    InvalidRecord,
    StorageFaultLatched,
    Policy(Rejected),
}

pub struct PersistentArbiter<S, P> {
    state: Arbiter,
    record: Record,
    storage_fault: bool,
    store: S,
    output: P,
}

impl<S: Store, P: PumpOutput> PersistentArbiter<S, P> {
    pub fn boot(budget: u32, mut store: S, mut output: P) -> Result<Self, Error<S::Error>> {
        output.select(None);
        let mut record = store.load().map_err(Error::Storage)?;
        if record.starts > record.charged || record.charged > budget {
            return Err(Error::InvalidRecord);
        }
        // Every boot requires fresh safe readings and acknowledgement, even if the
        // last write of a fault was interrupted and the saved latch was still open.
        if !record.locked {
            record.locked = true;
            store.save(record).map_err(Error::Storage)?;
        }
        let state = Arbiter {
            phase: Phase::Idle,
            interlock: Interlock::HazardPresent,
            budget,
            charged: record.charged,
            starts: record.starts,
        };
        Ok(Self {
            state,
            record,
            storage_fault: false,
            store,
            output,
        })
    }

    pub const fn state(&self) -> &Arbiter {
        &self.state
    }

    /// Feed Normalize only after fresh measurements confirm all permissives.
    /// A cold restart must call boot with freshly opened storage.
    pub fn apply(&mut self, event: Event) -> Result<(), Error<S::Error>> {
        if self.storage_fault {
            return Err(Error::StorageFaultLatched);
        }

        let mut next = self.state;
        next.apply(event).map_err(Error::Policy)?;
        let before = active(&self.state);
        let after = active(&next);
        if before.is_some() && after.is_none() {
            self.output.select(None);
        }

        let record = Record {
            charged: next.charged(),
            starts: next.starts(),
            locked: next.interlock() != Interlock::Ready,
        };
        if record != self.record {
            if let Err(error) = self.store.save(record) {
                self.output.select(None);
                self.storage_fault = true;
                let _ = self.state.apply(Event::Trip);
                return Err(Error::Storage(error));
            }
            self.record = record;
        }

        self.state = next;
        if after.is_some() && before != after {
            self.output.select(after);
        }
        Ok(())
    }
}

fn active(state: &Arbiter) -> Option<Plant> {
    match state.phase() {
        Phase::Watering(plant) => Some(plant),
        Phase::Idle | Phase::Reserved(_) => None,
    }
}
