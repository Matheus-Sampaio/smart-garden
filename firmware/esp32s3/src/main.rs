use esp_idf_svc::{
    hal::{
        delay::BLOCK,
        gpio::{AnyInputPin, AnyOutputPin, Input, Output, PinDriver, Pull},
        peripherals::Peripherals,
        uart::{UartRxDriver, config},
    },
    nvs::{EspDefaultNvs, EspDefaultNvsPartition},
};
use garden_irrigation::{
    Event, Plant,
    bench::{OutputLines, SequencedOutput},
    persistence::{PersistentArbiter, Record, Store},
};
use std::{
    error::Error,
    thread,
    time::{Duration, Instant},
};

const RECORD_KEY: &str = "ledger";
const BUDGET: u32 = 8;
const PULSE: Duration = Duration::from_millis(500);
const FEEDBACK_GRACE: Duration = Duration::from_millis(100);
const POLL: Duration = Duration::from_millis(5);

type Session = PersistentArbiter<NvsLedger, SequencedOutput<Outputs>>;

struct NvsLedger(EspDefaultNvs);

impl Store for NvsLedger {
    type Error = Box<dyn Error>;

    fn load(&mut self) -> Result<Record, Self::Error> {
        let mut buf = [0; Record::ENCODED_LEN];
        let bytes = self
            .0
            .get_blob(RECORD_KEY, &mut buf)?
            .ok_or("missing ledger")?;
        Record::decode(bytes).ok_or_else(|| "invalid ledger".into())
    }

    fn save(&mut self, record: Record) -> Result<(), Self::Error> {
        self.0.set_blob(RECORD_KEY, &record.encode())?;
        Ok(())
    }
}

struct Outputs {
    gate: PinDriver<'static, Output>,
    basil: PinDriver<'static, Output>,
    oregano: PinDriver<'static, Output>,
    chives: PinDriver<'static, Output>,
}

impl OutputLines for Outputs {
    fn gate(&mut self, enabled: bool) {
        set_output(&mut self.gate, enabled);
    }

    fn channel(&mut self, plant: Plant, enabled: bool) {
        let pin = match plant {
            Plant::Basil => &mut self.basil,
            Plant::Oregano => &mut self.oregano,
            Plant::Chives => &mut self.chives,
        };
        set_output(pin, enabled);
    }
}

fn set_output(pin: &mut PinDriver<'_, Output>, enabled: bool) {
    let result = if enabled {
        pin.set_high()
    } else {
        pin.set_low()
    };
    result.expect("GPIO write failed; hardware K0 must default off");
}

struct Inputs {
    clean: PinDriver<'static, Input>,
    drain: PinDriver<'static, Input>,
    fixture: PinDriver<'static, Input>,
    feedback: PinDriver<'static, Input>,
}

impl Inputs {
    fn permissive(&self) -> bool {
        self.clean.is_low() && self.drain.is_low() && self.fixture.is_low()
    }

    fn safe_idle(&self) -> bool {
        self.permissive() && self.feedback.is_low()
    }
}

fn apply(session: &mut Session, event: Event) -> Result<(), String> {
    session.apply(event).map_err(|err| format!("{err:?}"))
}

fn stop_for_fault(session: &mut Session, reason: &str) -> Result<(), String> {
    apply(session, Event::Trip)?;
    Err(reason.to_owned())
}

fn pulse(session: &mut Session, inputs: &Inputs) -> Result<(), String> {
    apply(session, Event::Start)?;
    let started = Instant::now();
    let mut saw_feedback = false;
    while started.elapsed() < PULSE {
        let feedback = inputs.feedback.is_high();
        if !inputs.permissive()
            || (!feedback && (saw_feedback || started.elapsed() >= FEEDBACK_GRACE))
        {
            return stop_for_fault(session, "input open or K0 feedback lost");
        }
        saw_feedback |= feedback;
        thread::sleep(POLL);
    }
    apply(session, Event::Finish)?;
    let released = Instant::now();
    while inputs.feedback.is_high() {
        if released.elapsed() >= FEEDBACK_GRACE {
            return stop_for_fault(session, "K0 feedback stayed high after cutoff");
        }
        thread::sleep(POLL);
    }
    Ok(())
}

fn handle(command: &str, session: &mut Session, inputs: &Inputs) -> Result<(), String> {
    let event = match command {
        "safe" => Event::Normalize,
        "ack" => Event::Acknowledge,
        "reserve basil" => Event::Reserve(Plant::Basil),
        "reserve oregano" => Event::Reserve(Plant::Oregano),
        "reserve chives" => Event::Reserve(Plant::Chives),
        "pulse" => Event::Start,
        "trip" => return apply(session, Event::Trip),
        "status" => return Ok(()),
        _ => return Err("unknown command".into()),
    };
    if !inputs.safe_idle() {
        return stop_for_fault(session, "fixture, float or feedback not safe at idle");
    }
    if event == Event::Start {
        return pulse(session, inputs);
    }
    apply(session, event)
}

fn print_state(session: &Session) {
    let state = session.state();
    println!(
        "phase={:?} lock={:?} charged={} starts={}",
        state.phase(),
        state.interlock(),
        state.charged(),
        state.starts()
    );
}

fn read_command(console: &UartRxDriver<'_>) -> Result<String, Box<dyn Error>> {
    let mut command = Vec::with_capacity(32);
    let mut byte = [0];
    loop {
        if console.read(&mut byte, BLOCK)? == 0 {
            continue;
        }
        match byte[0] {
            b'\r' | b'\n' if command.is_empty() => continue,
            b'\r' | b'\n' => return Ok(String::from_utf8(command)?),
            byte if command.len() < 32 => command.push(byte),
            _ => return Err("console command too long".into()),
        }
    }
}

fn run() -> Result<(), Box<dyn Error>> {
    let peripherals = Peripherals::take()?;
    let pins = peripherals.pins;
    let mut gate = PinDriver::output(pins.gpio17)?;
    gate.set_low()?;
    let outputs = SequencedOutput::new(Outputs {
        gate,
        basil: PinDriver::output(pins.gpio10)?,
        oregano: PinDriver::output(pins.gpio11)?,
        chives: PinDriver::output(pins.gpio12)?,
    });
    let inputs = Inputs {
        clean: PinDriver::input(pins.gpio14, Pull::Up)?,
        drain: PinDriver::input(pins.gpio15, Pull::Up)?,
        fixture: PinDriver::input(pins.gpio21, Pull::Up)?,
        feedback: PinDriver::input(pins.gpio18, Pull::Down)?,
    };

    let partition = EspDefaultNvsPartition::take_with(false)?;
    let mut store = NvsLedger(EspDefaultNvs::new(partition, "garden-bench", true)?);
    let console = UartRxDriver::new(
        peripherals.uart0,
        pins.gpio44,
        None::<AnyInputPin>,
        None::<AnyOutputPin>,
        &config::Config::new(),
    )?;
    if store.0.blob_len(RECORD_KEY)?.is_none() {
        println!("ledger missing; open fixture, type 'commission fixture', then reset");
        let command = read_command(&console)?;
        if command.trim() == "commission fixture"
            && inputs.fixture.is_high()
            && inputs.feedback.is_low()
        {
            store.save(Record::INITIAL)?;
            println!("ledger commissioned; reset required");
        }
        return Ok(());
    }

    let mut session = PersistentArbiter::boot(BUDGET, store, outputs)
        .map_err(|err| format!("boot refused: {err:?}"))?;
    println!("smart-garden bench; limited dry-load pulse only");
    print_state(&session);
    loop {
        if let Err(error) = handle(read_command(&console)?.trim(), &mut session, &inputs) {
            println!("ERROR {error}");
        }
        print_state(&session);
    }
}

fn main() {
    esp_idf_svc::sys::link_patches();
    if let Err(error) = run() {
        eprintln!("BENCH DISABLED: {error}");
    }
}
