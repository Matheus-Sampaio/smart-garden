use garden_irrigation::{
    Plant,
    bench::{OutputLines, SequencedOutput},
    persistence::{PumpOutput, Record},
};
use std::cell::RefCell;

#[derive(Debug, Eq, PartialEq)]
enum Write {
    Gate(bool),
    Channel(Plant, bool),
}

struct Lines<'a>(&'a RefCell<Vec<Write>>);

impl OutputLines for Lines<'_> {
    fn gate(&mut self, enabled: bool) {
        self.0.borrow_mut().push(Write::Gate(enabled));
    }

    fn channel(&mut self, plant: Plant, enabled: bool) {
        self.0.borrow_mut().push(Write::Channel(plant, enabled));
    }
}

#[test]
fn gate_is_cut_before_switching_channels_and_armed_last() {
    let writes = RefCell::new(Vec::new());
    let all_off = [
        Write::Gate(false),
        Write::Channel(Plant::Basil, false),
        Write::Channel(Plant::Oregano, false),
        Write::Channel(Plant::Chives, false),
    ];
    let mut output = SequencedOutput::new(Lines(&writes));
    assert_eq!(writes.take(), all_off);
    output.select(Some(Plant::Oregano));
    let pulse = writes.take();
    assert_eq!(&pulse[..4], &all_off);
    assert_eq!(
        &pulse[4..],
        &[Write::Channel(Plant::Oregano, true), Write::Gate(true)]
    );
    output.select(None);
    assert_eq!(writes.take(), all_off);
}

#[test]
fn nvs_record_rejects_unknown_version_invalid_counters_and_truncation() {
    let record = Record {
        charged: 256,
        starts: 2,
        locked: true,
    };
    let mut bytes = record.encode();
    assert_eq!(Record::decode(&bytes), Some(record));
    assert_eq!(Record::decode(&bytes[..12]), None);
    bytes[3] = 2;
    assert_eq!(Record::decode(&bytes), None);
    bytes[3] = 1;
    bytes[11] = 1;
    assert_eq!(Record::decode(&bytes), None);
}
