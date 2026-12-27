const { test } = require('node:test');
const assert = require('node:assert/strict');
const LunchSim = require('../sim.js');
const choices = ['base', 'cash', 'tables', 'early'];
const stages = new Set(['class', 'walk', 'kitchen', 'toCash', 'cash', 'wait', 'toSeat', 'eat', 'return', 'done']);
const end = (choice, options) => new LunchSim(choice, options).advance(1200);

test('each second has 120 distinct pupils, exclusive chairs and exclusive tills', () => {
  for (const choice of choices) {
    const sim = new LunchSim(choice);
    do {
      const { students, seats, free, registers, stock, queues, eaten } = sim.view();
      const claims = new Set(), lanes = new Set();
      let portions = 0, finished = 0;
      const waiting = { kitchen: 0, cash: 0, seats: 0 };
      assert.equal(students.length, 120);
      for (const [id, s] of students.entries()) {
        assert.equal(s.id, id);
        assert.ok(stages.has(s.stage));
        assert.ok(s.progress >= 0 && s.progress <= 1);
        assert.ok(Number.isInteger(s.slot) && s.slot >= 0);
        if (s.stage === 'toSeat' || s.stage === 'eat') {
          assert.ok(s.seat >= 0 && s.seat < seats && !claims.has(s.seat));
          claims.add(s.seat);
        }
        if (s.lane !== -1) {
          assert.equal(s.stage, 'cash');
          assert.ok(s.lane >= 0 && s.lane < registers && !lanes.has(s.lane));
          lanes.add(s.lane);
        }
        if (s.stage === 'kitchen' && s.slot > 0) waiting.kitchen++;
        if (s.stage === 'cash' && s.lane === -1) waiting.cash++;
        if (s.stage === 'wait') waiting.seats++;
        if (!['class', 'walk', 'kitchen'].includes(s.stage) || (s.stage === 'kitchen' && s.slot === 0)) portions++;
        if (s.stage === 'done' || s.stage === 'return') finished++;
      }
      assert.equal(free + claims.size, seats);
      assert.equal(stock + portions, 120);
      assert.deepEqual(queues, waiting);
      assert.equal(eaten, finished);
      if (!sim.done) sim.advance(1);
      else break;
    } while (true);
  }
});

test('speed, skipped frames, restoring a JSON save and replay give the same result', () => {
  for (const choice of choices) {
    const slow = new LunchSim(choice);
    const fast = new LunchSim(choice);
    for (let i = 0; i < 4801; i++) slow.advance(1 / 12);
    const restored = LunchSim.restore(JSON.parse(JSON.stringify(slow.save())));
    assert.deepEqual(restored.view(), slow.view());
    while (!slow.done) slow.advance(1 / 12);
    while (!fast.done) fast.advance(4 / 12);
    while (!restored.done) restored.advance(4 / 12);
    const expected = end(choice);
    for (const sim of [slow, fast, restored]) {
      assert.deepEqual(sim.report(), expected.report());
      assert.deepEqual(sim.view(), expected.view());
      assert.deepEqual(sim.advance(1).view(), expected.view());
    }
  }
});

test('a bell closes the lunch even with a blocked room or depleted stock', () => {
  for (const choice of choices) {
    const blocked = end(choice, { seats: 0 });
    assert.equal(blocked.done, true);
    assert.equal(blocked.report().eaten, 0);
    assert.equal(blocked.view().free, 0);
    assert.ok(blocked.report().students.some(s => s.reason === 'seats'));
    const limited = end(choice, { stock: 1 });
    assert.equal(limited.report().eaten, 1);
    assert.equal(limited.report().unserved, 119);
    assert.equal(limited.view().stock, 0);
    assert.deepEqual(LunchSim.restore(limited.save()).report(), limited.report());
  }
});

test('extra empty chairs cannot speed up a till, a second till moves the queue to the tables', () => {
  const base = end('base').report();
  const tables = end('tables').report();
  const cash = end('cash').report();
  assert.equal(base.eaten, 55);
  assert.equal(base.peak.seats, 0);
  assert.equal(tables.eaten, base.eaten);
  assert.deepEqual(tables.students.map(s => s.paid), base.students.map(s => s.paid));
  assert.ok(base.served.cash <= 90 && base.eaten <= 60);
  assert.equal(cash.eaten, 72);
  assert.equal(cash.served.cash, 120);
  assert.equal(cash.peak.cash, 0);
  assert.ok(cash.peak.seats > 0);
  assert.deepEqual(cash.students.map(s => s.food), base.students.map(s => s.food));
  assert.equal(base.amina.reason, 'eat');
  assert.equal(cash.amina.reason, 'ok');
  assert.ok(cash.amina.paid < base.amina.paid);
});

test('early lunch shifts one class by five minutes, each child still gets a 15-minute break', () => {
  const sim = new LunchSim('early');
  assert.equal(sim.duration, 1200);
  assert.equal(sim.advance(299).view().students.filter(s => s.stage === 'class').length, 100);
  const early = sim.advance(901).report();
  const base = end('base').report();
  assert.equal(early.eaten, 75);
  assert.equal(early.groups[0], 20);
  for (const s of early.students) {
    const offset = s.group === 0 ? 0 : 300;
    assert.equal(s.deadline, offset + 900);
    assert.equal(s.depart, base.students[s.id].depart + offset);
    assert.equal(s.arrive, base.students[s.id].arrive + offset);
    if (s.finished !== null) assert.ok(s.finished <= s.deadline);
  }
});

test('each report explains every outcome, including late returns among the pupils who ate', () => {
  for (const choice of choices) {
    const r = end(choice).report();
    const count = (...reasons) => r.students.filter(s => reasons.includes(s.reason)).length;
    assert.equal(r.unserved, count('class', 'kitchen', 'cash'));
    assert.equal(r.unfinished, count('seats', 'eat'));
    assert.equal(r.late, count('late'));
    assert.equal(r.eaten, count('ok', 'late'));
    assert.equal(r.eaten + r.unfinished + r.unserved, 120);
    assert.equal(r.groups.reduce((a, b) => a + b), r.eaten);
    assert.equal(r.amina.id, 0);
    for (const s of r.students) {
      if (s.finished !== null) assert.equal(s.finished - s.seated, 300);
      if (s.back !== null) assert.equal(s.back - s.finished, s.arrive - s.depart);
    }
  }
});
