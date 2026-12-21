use garden_irrigation::{Arbiter, Event, Interlock, Phase, Plant};
use std::collections::{HashSet, VecDeque};

const EVENTS: [(&str, Event); 9] = [
    ("Reserve(basil)", Event::Reserve(Plant::Basil)),
    ("Reserve(oregano)", Event::Reserve(Plant::Oregano)),
    ("Reserve(chives)", Event::Reserve(Plant::Chives)),
    ("Start", Event::Start),
    ("Finish", Event::Finish),
    ("Trip", Event::Trip),
    ("Normalize", Event::Normalize),
    ("Acknowledge", Event::Acknowledge),
    ("Restart", Event::Restart),
];

fn main() {
    let initial = Arbiter::new(3);
    let mut seen = HashSet::from([initial]);
    let mut pending = VecDeque::from([initial]);
    println!("INITIAL\t{}", key(initial));
    while let Some(state) = pending.pop_front() {
        let before = key(state);
        println!("STATE\t{before}");
        for (label, event) in EVENTS {
            let mut next = state;
            match next.apply(event) {
                Ok(()) if state != next => {
                    println!("EDGE\t{before}\t{label}\t{}", key(next));
                    if seen.insert(next) {
                        pending.push_back(next);
                    }
                }
                Err(_) => assert_eq!(state, next, "rejected event changed state: {label}"),
                Ok(()) => {}
            }
        }
    }
}

fn key(state: Arbiter) -> String {
    let (active, reserved) = match state.phase() {
        Phase::Idle => ("{}", "idle"),
        Phase::Reserved(plant) => ("{}", plant_name(plant)),
        Phase::Watering(plant) => (plant_name(plant), "idle"),
    };
    let (hazard, locked) = match state.interlock() {
        Interlock::Ready => (false, false),
        Interlock::HazardPresent => (true, true),
        Interlock::AwaitingAcknowledgement => (false, true),
    };
    format!(
        "{active},{reserved},{},{},{hazard},{locked}",
        state.charged(),
        state.starts()
    )
}

fn plant_name(plant: Plant) -> &'static str {
    match plant {
        Plant::Basil => "basil",
        Plant::Oregano => "oregano",
        Plant::Chives => "chives",
    }
}
