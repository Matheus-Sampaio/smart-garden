use garden_irrigation::{
    Event, Plant,
    persistence::{PersistentArbiter, PumpOutput, Record, Store},
};
use std::{
    cell::Cell,
    env,
    fs::{self, OpenOptions},
    io::{self, Write},
    path::{Path, PathBuf},
    process::{self, ExitCode},
};

#[derive(Clone, Copy)]
enum Fault {
    BeforeWrite,
    TornWrite,
    AfterSync,
}

struct Journal<'a> {
    path: &'a Path,
    fault: &'a Cell<Option<Fault>>,
}

impl Store for Journal<'_> {
    type Error = io::Error;

    fn load(&mut self) -> io::Result<Record> {
        let contents = fs::read_to_string(self.path)?;
        if !contents.ends_with('\n') {
            return Err(invalid_record());
        }
        let mut lines = contents.lines();
        if decode(lines.next().ok_or_else(invalid_record)?)? != Record::INITIAL {
            return Err(invalid_record());
        }
        let mut last = Record::INITIAL;
        for line in lines {
            let next = decode(line)?;
            if next.charged < last.charged || next.starts < last.starts {
                return Err(invalid_record());
            }
            last = next;
        }
        Ok(last)
    }

    fn save(&mut self, record: Record) -> io::Result<()> {
        let fault = self.fault.take();
        if matches!(fault, Some(Fault::BeforeWrite)) {
            return Err(io::Error::other("injetado: antes de gravar"));
        }
        let mut file = OpenOptions::new().append(true).open(self.path)?;
        let line = encode(record);
        if matches!(fault, Some(Fault::TornWrite)) {
            file.write_all(&line.as_bytes()[..line.len() - 2])?;
            file.sync_all()?;
            return Err(io::Error::other("injetado: gravacao incompleta"));
        }
        file.write_all(line.as_bytes())?;
        file.sync_all()?;
        if matches!(fault, Some(Fault::AfterSync)) {
            return Err(io::Error::other("injetado: depois de sincronizar"));
        }
        Ok(())
    }
}

fn encode(record: Record) -> String {
    let Record {
        charged,
        starts,
        locked,
    } = record;
    format!("SG1 {charged} {starts} {}\n", u8::from(locked))
}

fn decode(line: &str) -> io::Result<Record> {
    let fields: Vec<_> = line.split(' ').collect();
    let ["SG1", charged, starts, latch] = fields.as_slice() else {
        return Err(invalid_record());
    };
    let charged = charged.parse().map_err(|_| invalid_record())?;
    let starts = starts.parse().map_err(|_| invalid_record())?;
    let locked = match *latch {
        "0" => false,
        "1" => true,
        _ => return Err(invalid_record()),
    };
    if starts > charged {
        return Err(invalid_record());
    }
    Ok(Record {
        charged,
        starts,
        locked,
    })
}

fn invalid_record() -> io::Error {
    io::Error::new(io::ErrorKind::InvalidData, "registro de irrigacao invalido")
}

struct SimulatedPumps;

impl PumpOutput for SimulatedPumps {
    fn select(&mut self, pump: Option<Plant>) {
        match pump {
            Some(plant) => println!("pump={plant:?}"),
            None => println!("pump=off"),
        }
    }
}

fn run() -> Result<(), String> {
    let args: Vec<_> = env::args_os().skip(1).collect();
    let [command, journal] = args.as_slice() else {
        return Err("uso: reboot_sim init|run REGISTRO".into());
    };
    let journal = PathBuf::from(journal);
    if command == "init" {
        let mut file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&journal)
            .map_err(|err| err.to_string())?;
        file.write_all(encode(Record::INITIAL).as_bytes())
            .and_then(|()| file.sync_all())
            .map_err(|err| err.to_string())?;
        return Ok(());
    }
    if command != "run" {
        return Err("uso: reboot_sim init|run REGISTRO".into());
    }

    let fault = Cell::new(None);
    let store = Journal {
        path: &journal,
        fault: &fault,
    };
    let mut controller = PersistentArbiter::boot(3, store, SimulatedPumps)
        .map_err(|err| format!("boot: {err:?}"))?;
    show(&controller);
    for line in io::stdin().lines() {
        let line = line.map_err(|err| err.to_string())?;
        let event = match line.trim() {
            "reserve basil" => Event::Reserve(Plant::Basil),
            "reserve oregano" => Event::Reserve(Plant::Oregano),
            "start" => Event::Start,
            "finish" => Event::Finish,
            "trip" => Event::Trip,
            "safe" => Event::Normalize,
            "ack" => Event::Acknowledge,
            "fail before" => {
                fault.set(Some(Fault::BeforeWrite));
                continue;
            }
            "fail torn" => {
                fault.set(Some(Fault::TornWrite));
                continue;
            }
            "fail after" => {
                fault.set(Some(Fault::AfterSync));
                continue;
            }
            "power-cut" => {
                println!("power-cut");
                io::stdout().flush().map_err(|err| err.to_string())?;
                process::exit(0);
            }
            "" => continue,
            _ => return Err(format!("comando desconhecido: {line}")),
        };
        if let Err(err) = controller.apply(event) {
            println!("rejected {line}: {err:?}");
        }
        show(&controller);
    }
    Ok(())
}

fn show(controller: &PersistentArbiter<Journal<'_>, SimulatedPumps>) {
    let state = controller.state();
    println!(
        "state={:?} lock={:?} charged={} starts={}",
        state.phase(),
        state.interlock(),
        state.charged(),
        state.starts()
    );
}

fn main() -> ExitCode {
    match run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(err) => {
            eprintln!("{err}");
            ExitCode::FAILURE
        }
    }
}
