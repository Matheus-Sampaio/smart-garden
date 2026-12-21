--------------------------- MODULE Irrigation ---------------------------
EXTENDS Naturals, FiniteSets

CONSTANT Plants, NoPlant, Budget
VARIABLES active, reserved, charged, starts, hazard, locked

vars == <<active, reserved, charged, starts, hazard, locked>>

Init ==
  /\ active = {}
  /\ reserved = NoPlant
  /\ charged = 0
  /\ starts = 0
  /\ hazard = FALSE
  /\ locked = FALSE

Reserve(p) ==
  /\ active = {}
  /\ reserved = NoPlant
  /\ ~hazard /\ ~locked
  /\ charged < Budget
  /\ reserved' = p
  /\ charged' = charged + 1
  /\ UNCHANGED <<active, starts, hazard, locked>>

Start ==
  /\ reserved # NoPlant
  /\ ~hazard /\ ~locked
  /\ active' = active \cup {reserved}
  /\ reserved' = NoPlant
  /\ starts' = starts + 1
  /\ UNCHANGED <<charged, hazard, locked>>

Finish ==
  /\ active # {}
  /\ active' = {}
  /\ UNCHANGED <<reserved, charged, starts, hazard, locked>>

Trip ==
  /\ hazard' = TRUE
  /\ locked' = TRUE
  /\ active' = {}
  /\ reserved' = NoPlant
  /\ UNCHANGED <<charged, starts>>

Normalize ==
  /\ hazard
  /\ hazard' = FALSE
  /\ UNCHANGED <<active, reserved, charged, starts, locked>>

Acknowledge ==
  /\ locked /\ ~hazard
  /\ locked' = FALSE
  /\ UNCHANGED <<active, reserved, charged, starts, hazard>>

Restart ==
  /\ active' = {}
  /\ reserved' = NoPlant
  /\ UNCHANGED <<charged, starts, hazard, locked>>

Next ==
  \/ \E p \in Plants: Reserve(p)
  \/ Start
  \/ Finish
  \/ Trip
  \/ Normalize
  \/ Acknowledge
  \/ Restart

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ active \in SUBSET Plants
  /\ reserved \in Plants \cup {NoPlant}
  /\ charged \in 0..Budget
  /\ starts \in 0..Budget
  /\ hazard \in BOOLEAN
  /\ locked \in BOOLEAN

OnePump == Cardinality(active) <= 1
Interlock == (hazard \/ locked) => active = {} /\ reserved = NoPlant
StartHasReservation == starts + (IF reserved = NoPlant THEN 0 ELSE 1) <= charged
BudgetDoesNotReopen == [][charged' >= charged]_vars
=============================================================================
