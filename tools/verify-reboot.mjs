import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function verifyReboot(run, scratch) {
  const simulator = ['run', '--locked', '--quiet', '-p', 'garden-irrigation', '--example', 'reboot_sim', '--'];
  const launch = (journal, commands, expected = 0) =>
    run('cargo', [...simulator, 'run', journal], expected, commands + '\n');
  const init = (scenario) => {
    const journal = join(scratch, scenario + '.journal');
    run('cargo', [...simulator, 'init', journal]);
    return journal;
  };
  const requireOff = (stdout) => {
    assert.match(stdout, /^pump=off\r?$/m);
    assert.ok(stdout.startsWith('pump=off'));
    assert.doesNotMatch(stdout, /^pump=(?!off\r?$)/m);
  };
  const begin = 'safe\nack\nreserve basil\nstart';
  const firstBoot = (transcript, charged, starts) => {
    assert.match(transcript, new RegExp('^pump=off\\r?\\nstate=Idle lock=HazardPresent charged=' +
      charged + ' starts=' + starts + '(?:\\r?\\n|$)'));
  };
  const journalTail = (journal) => readFileSync(journal, 'utf8').trimEnd().split('\n').at(-1);

  const reboot = init('mid-dose');
  const active = launch(reboot, begin + '\npower-cut').stdout;
  assert.match(active, /pump=Basil\r?\nstate=Watering\(Basil\)/);
  assert.equal(journalTail(reboot), 'SG1 1 1 0');
  const afterCut = launch(reboot, 'start\nack\nsafe\nstart\nack\nstart\nreserve oregano').stdout;
  firstBoot(afterCut, 1, 1);
  requireOff(afterCut);
  assert.match(afterCut, /rejected ack: Policy\(AcknowledgementUnavailable\)/);
  assert.match(afterCut, /rejected start: Policy\(NoReservation\)/);
  assert.equal(journalTail(reboot), 'SG1 2 1 0');

  const budget = init('budget-across-restarts');
  for (const charged of [0, 1, 2]) {
    const reserved = launch(budget, 'safe\nack\nreserve basil\npower-cut').stdout;
    firstBoot(reserved, charged, 0);
    requireOff(reserved);
    assert.match(reserved, /state=Reserved\(Basil\) lock=Ready/);
    assert.equal(journalTail(budget), `SG1 ${charged + 1} 0 0`);
  }
  const exhausted = launch(budget, 'safe\nack\nstart\nreserve oregano\nstart').stdout;
  firstBoot(exhausted, 3, 0);
  requireOff(exhausted);
  assert.match(exhausted, /rejected reserve oregano: Policy\(BudgetExhausted\)/);
  assert.equal(exhausted.match(/rejected start: Policy\(NoReservation\)/g)?.length, 2);
  assert.equal(journalTail(budget), 'SG1 3 0 0');

  const latched = init('persisted-trip');
  const tripped = launch(latched, begin + '\ntrip\nsafe\npower-cut').stdout;
  assert.match(tripped, /state=Watering\(Basil\)[^\r\n]*\r?\npump=off\r?\nstate=Idle lock=HazardPresent/);
  assert.equal(journalTail(latched), 'SG1 1 1 1');
  const afterTrip = launch(latched, 'ack\nreserve oregano\nsafe\nreserve oregano').stdout;
  firstBoot(afterTrip, 1, 1);
  requireOff(afterTrip);
  assert.match(afterTrip, /rejected reserve oregano: Policy\(Interlocked\)/);
  assert.equal(journalTail(latched), 'SG1 1 1 1');

  const failedTrip = init('failed-trip');
  const failed = launch(failedTrip, begin + '\nfail before\ntrip\nsafe\nack\nreserve oregano').stdout;
  assert.match(failed, /state=Watering\(Basil\)[^\r\n]*\r?\npump=off[\s\S]*rejected trip: Storage\(/);
  assert.match(failed, /rejected ack: StorageFaultLatched/);
  assert.equal(journalTail(failedTrip), 'SG1 1 1 0');
  const rebootAfterFailure = launch(failedTrip, 'start\nack\nreserve oregano').stdout;
  firstBoot(rebootAfterFailure, 1, 1);
  requireOff(rebootAfterFailure);
  assert.equal(journalTail(failedTrip), 'SG1 1 1 1');

  const failedReserve = init('ambiguous-reserve');
  const ambiguous = launch(failedReserve, 'safe\nack\nfail after\nreserve basil\nstart').stdout;
  requireOff(ambiguous);
  assert.match(ambiguous, /rejected reserve basil: Storage\(/);
  assert.match(ambiguous, /rejected start: StorageFaultLatched/);
  assert.equal(journalTail(failedReserve), 'SG1 1 0 0');
  const afterAmbiguous = launch(failedReserve, 'safe\nack\nstart').stdout;
  firstBoot(afterAmbiguous, 1, 0);
  requireOff(afterAmbiguous);

  for (const failure of ['before', 'torn', 'after']) {
    const journal = init(`start-write-${failure}`);
    const attempt = launch(journal, `safe\nack\nreserve basil\nfail ${failure}\nstart\nstart`).stdout;
    requireOff(attempt);
    assert.match(attempt, /state=Reserved\(Basil\) lock=Ready charged=1 starts=0/);
    assert.match(attempt, /rejected start: Storage\(/);
    assert.match(attempt, /rejected start: StorageFaultLatched/);

    if (failure === 'torn') {
      const damaged = readFileSync(journal, 'utf8');
      assert.ok(damaged.endsWith('SG1 1 0 0\nSG1 1 1 '));
      const refused = launch(journal, 'safe\nack\nstart', 1);
      requireOff(refused.stdout);
      assert.match(refused.stderr, /boot: Storage\(/);
      assert.equal(readFileSync(journal, 'utf8'), damaged);
      continue;
    }

    const starts = failure === 'after' ? 1 : 0;
    assert.equal(journalTail(journal), `SG1 1 ${starts} 0`);
    const recovered = launch(journal, 'ack\nstart').stdout;
    firstBoot(recovered, 1, starts);
    requireOff(recovered);
    assert.match(recovered, /rejected ack: Policy\(AcknowledgementUnavailable\)/);
    assert.equal(journalTail(journal), `SG1 1 ${starts} 1`);

    const acknowledged = launch(journal, 'safe\nack\nstart').stdout;
    firstBoot(acknowledged, 1, starts);
    requireOff(acknowledged);
    assert.match(acknowledged, /rejected start: Policy\(NoReservation\)/);
    assert.equal(journalTail(journal), `SG1 1 ${starts} 0`);
  }

  const torn = init('torn-write');
  requireOff(launch(torn, 'safe\nack\nfail torn\nreserve basil\nstart').stdout);
  const afterTorn = launch(torn, 'safe\nack\nstart', 1);
  requireOff(afterTorn.stdout);
  assert.match(afterTorn.stderr, /boot: Storage\(/);
  assert.ok(!readFileSync(torn, 'utf8').endsWith('\n'));

  const missing = launch(join(scratch, 'missing.journal'), '', 1);
  requireOff(missing.stdout);
  assert.match(missing.stderr, /boot: Storage\(/);
  console.log('Simulador: reinicio durante dose, saldo entre reinicios, bloqueio e falhas de gravacao e leitura verificados.');
}
