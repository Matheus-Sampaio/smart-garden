//! Output sequencing shared by the bench firmware and host verification.

use crate::{Plant, persistence::PumpOutput};

pub trait OutputLines {
    fn gate(&mut self, enabled: bool);
    fn channel(&mut self, plant: Plant, enabled: bool);
}

pub struct SequencedOutput<T> {
    lines: T,
}

impl<T: OutputLines> SequencedOutput<T> {
    pub fn new(lines: T) -> Self {
        let mut output = Self { lines };
        output.select(None);
        output
    }
}

impl<T: OutputLines> PumpOutput for SequencedOutput<T> {
    fn select(&mut self, pump: Option<Plant>) {
        self.lines.gate(false);
        for plant in [Plant::Basil, Plant::Oregano, Plant::Chives] {
            self.lines.channel(plant, false);
        }
        if let Some(plant) = pump {
            self.lines.channel(plant, true);
            self.lines.gate(true);
        }
    }
}
