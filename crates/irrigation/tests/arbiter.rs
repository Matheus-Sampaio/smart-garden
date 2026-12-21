use garden_irrigation::{Arbiter, Event, Interlock, Phase, Plant, Rejected};

#[test]
fn start_requires_a_prepaid_reservation_for_one_plant() {
    let mut arbiter = Arbiter::new(2);
    assert_eq!(arbiter.apply(Event::Start), Err(Rejected::NoReservation));
    arbiter.apply(Event::Reserve(Plant::Basil)).unwrap();
    assert_eq!(arbiter.charged(), 1);
    assert_eq!(arbiter.starts(), 0);
    assert_eq!(arbiter.phase(), Phase::Reserved(Plant::Basil));

    arbiter.apply(Event::Start).unwrap();
    assert_eq!(arbiter.phase(), Phase::Watering(Plant::Basil));
    assert_eq!(arbiter.starts(), 1);
    assert_eq!(
        arbiter.apply(Event::Reserve(Plant::Oregano)),
        Err(Rejected::Busy)
    );
    assert_eq!(arbiter.apply(Event::Start), Err(Rejected::NoReservation));
    assert_eq!(arbiter.phase(), Phase::Watering(Plant::Basil));
    arbiter.apply(Event::Finish).unwrap();
    arbiter.apply(Event::Reserve(Plant::Oregano)).unwrap();
}

#[test]
fn trip_cuts_the_dose_and_requires_normalization_and_acknowledgement() {
    let mut arbiter = Arbiter::new(2);
    arbiter.apply(Event::Reserve(Plant::Chives)).unwrap();
    arbiter.apply(Event::Start).unwrap();
    arbiter.apply(Event::Trip).unwrap();
    assert_eq!(arbiter.phase(), Phase::Idle);
    assert_eq!(
        arbiter.apply(Event::Acknowledge),
        Err(Rejected::AcknowledgementUnavailable)
    );
    arbiter.apply(Event::Normalize).unwrap();
    arbiter.apply(Event::Restart).unwrap();
    assert_eq!(arbiter.interlock(), Interlock::AwaitingAcknowledgement);
    assert_eq!(arbiter.apply(Event::Start), Err(Rejected::Interlocked));
    arbiter.apply(Event::Acknowledge).unwrap();
    assert_eq!(arbiter.apply(Event::Start), Err(Rejected::NoReservation));
    assert_eq!(arbiter.charged(), 1);
}

#[test]
fn restart_consumes_no_new_budget_and_does_not_refund_an_unused_reservation() {
    let mut arbiter = Arbiter::new(1);
    arbiter.apply(Event::Reserve(Plant::Oregano)).unwrap();
    arbiter.apply(Event::Restart).unwrap();
    assert_eq!(arbiter.phase(), Phase::Idle);
    assert_eq!(arbiter.starts(), 0);
    assert_eq!(arbiter.charged(), 1);
    assert_eq!(
        arbiter.apply(Event::Reserve(Plant::Basil)),
        Err(Rejected::BudgetExhausted)
    );
}
