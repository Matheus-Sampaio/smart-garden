#![no_std]

pub mod bench;
pub mod persistence;

#[derive(Clone, Copy, Debug, Eq, Hash, PartialEq)]
pub enum Plant {
    Basil,
    Oregano,
    Chives,
}

#[derive(Clone, Copy, Debug, Eq, Hash, PartialEq)]
pub enum Phase {
    Idle,
    Reserved(Plant),
    Watering(Plant),
}

#[derive(Clone, Copy, Debug, Eq, Hash, PartialEq)]
pub enum Interlock {
    Ready,
    HazardPresent,
    AwaitingAcknowledgement,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Event {
    Reserve(Plant),
    Start,
    Finish,
    Trip,
    Normalize,
    Acknowledge,
    Restart,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Rejected {
    Busy,
    Interlocked,
    BudgetExhausted,
    NoReservation,
    NotWatering,
    NoHazard,
    AcknowledgementUnavailable,
}

/// Deterministic irrigation policy. A transition changes the desired state only.
/// A device adapter must persist charges and interlocks and operate the pumps.
#[derive(Clone, Copy, Debug, Eq, Hash, PartialEq)]
pub struct Arbiter {
    phase: Phase,
    interlock: Interlock,
    budget: u32,
    charged: u32,
    starts: u32,
}

impl Arbiter {
    pub const fn new(budget: u32) -> Self {
        Self {
            phase: Phase::Idle,
            interlock: Interlock::Ready,
            budget,
            charged: 0,
            starts: 0,
        }
    }

    pub const fn phase(&self) -> Phase {
        self.phase
    }

    pub const fn interlock(&self) -> Interlock {
        self.interlock
    }

    pub const fn charged(&self) -> u32 {
        self.charged
    }

    pub const fn starts(&self) -> u32 {
        self.starts
    }

    pub fn apply(&mut self, event: Event) -> Result<(), Rejected> {
        match event {
            Event::Reserve(plant) => {
                self.require_ready()?;
                if self.phase != Phase::Idle {
                    return Err(Rejected::Busy);
                }
                if self.charged == self.budget {
                    return Err(Rejected::BudgetExhausted);
                }
                self.charged += 1;
                self.phase = Phase::Reserved(plant);
            }
            Event::Start => {
                self.require_ready()?;
                let Phase::Reserved(plant) = self.phase else {
                    return Err(Rejected::NoReservation);
                };
                self.starts += 1;
                self.phase = Phase::Watering(plant);
            }
            Event::Finish => {
                if !matches!(self.phase, Phase::Watering(_)) {
                    return Err(Rejected::NotWatering);
                }
                self.phase = Phase::Idle;
            }
            Event::Trip => {
                self.phase = Phase::Idle;
                self.interlock = Interlock::HazardPresent;
            }
            Event::Normalize => {
                if self.interlock != Interlock::HazardPresent {
                    return Err(Rejected::NoHazard);
                }
                self.interlock = Interlock::AwaitingAcknowledgement;
            }
            Event::Acknowledge => {
                if self.interlock != Interlock::AwaitingAcknowledgement {
                    return Err(Rejected::AcknowledgementUnavailable);
                }
                self.interlock = Interlock::Ready;
            }
            Event::Restart => self.phase = Phase::Idle,
        }
        Ok(())
    }

    fn require_ready(&self) -> Result<(), Rejected> {
        if self.interlock == Interlock::Ready {
            Ok(())
        } else {
            Err(Rejected::Interlocked)
        }
    }
}
