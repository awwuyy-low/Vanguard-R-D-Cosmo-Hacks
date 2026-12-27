const { test } = require('node:test');
const assert = require('node:assert/strict');
const SchoolDay = require('../day.js');
const LunchSim = require('../sim.js');

function atLunch(items = [], method = 'share') {
  const day = new SchoolDay();
  for (const key of items) assert.equal(day.toggle(key), true);
  assert.equal(day.startLessons(), true);
  day.advance(12600);
  assert.equal(day.decide(method), true);
  day.advance(12600);
  assert.equal(day.startLunch(), true);
  return day;
}

function roundTrip(day) {
  const restored = SchoolDay.restore(JSON.parse(JSON.stringify(day.save())));
  assert.deepEqual(restored.view(), day.view());
  assert.deepEqual(restored.report(), day.report());
  return restored;
}

test('protected spending, refundable purchases, daily hires and Friday forecast balance exactly', () => {
  const day = new SchoolDay();
  assert.equal(day.cash, 2000 + 1200 - 650 - 150 - 120 * 2);
  assert.equal(day.friday, 2800);
  assert.equal(day.staff.length, 9);
  for (const k of ['till', 'tables', 'room', 'cashier']) assert.ok(day.toggle(k));
  assert.equal(day.cash, 10);
  assert.equal(day.friday, 650);
  assert.equal(day.toggle('teacher'), false);
  assert.equal(day.cash, 10);
  assert.ok(day.toggle('tables'));
  assert.ok(day.toggle('teacher'));
  assert.equal(day.cash, 200);
  assert.equal(day.friday, 840);
  assert.equal(day.staff.length, 11);
  roundTrip(day);
  assert.ok(day.startLessons());
  assert.equal(day.toggle('room'), false);
  assert.equal(day.toggle('teacher'), false);
  assert.equal(day.startLessons(), false);
});

test('10:10 blocks even a giant time step; additional help and a lab unlock the practical', () => {
  const day = new SchoolDay();
  assert.equal(day.decide('share'), false);
  assert.equal(day.startLunch(), false);
  day.startLessons();
  day.advance(5999.5);
  assert.equal(day.lesson.decision, false);
  day.advance(1e5);
  assert.deepEqual(day.lesson, { time: 6000, duration: 12600, decision: true, method: null });
  assert.equal(day.toggle('till'), false);
  assert.equal(day.decide('split'), false);
  assert.equal(day.canDecide('assist'), false);
  roundTrip(day);
  assert.ok(day.toggle('teacher'));
  assert.ok(day.canDecide('assist'));
  assert.equal(day.decide('split'), false);
  assert.ok(day.toggle('room'));
  assert.ok(day.decide('split'));
  assert.equal(day.decide('share'), false);
  assert.equal(day.cash, 900);
  assert.equal(day.staff.find(s => s.id === 'extraTeacher').lesson, 'split');
  assert.equal(day.startLunch(), false);
  day.advance(1e5);
  assert.equal(day.lesson.time, 12600);
  assert.equal(day.phase, 'lessons');
  assert.ok(day.canStartLunch());
  assert.ok(day.startLunch());
  assert.equal(day.sim.time, 0);
  assert.equal(day.canOrder('hall'), false);
  assert.equal(day.report(), null);
});

test('all affordable morning combinations have valid staffing, room assignments and budgets', () => {
  const keys = ['till', 'tables', 'room', 'cashier', 'teacher', 'early'];
  for (let mask = 0; mask < 64; mask++) {
    const items = keys.filter((_, i) => mask & (1 << i));
    const spent = items.reduce((sum, k) => sum + SchoolDay.prices[k], 0);
    if (spent > 2160) continue;
    const day = atLunch(items, items.includes('teacher') ? 'assist' : 'share');
    const { staff, sim } = day.view();
    assert.equal(day.cash, 2160 - spent);
    assert.equal(sim.seats, items.includes('tables') ? 48 : 36);
    assert.equal(day.lesson.time, items.includes('early') ? 12300 : 12600);
    assert.equal(new Set(staff.map(s => s.id)).size, staff.length);
    assert.equal(staff.filter(s => s.lunch === 'cash').length, sim.registers);
    assert.equal(sim.registers, items.includes('till') && items.includes('cashier') ? 2 : 1);
    assert.equal(day.canOrder('hall'), !items.includes('room') && day.cash >= 80);
    assert.equal(day.canOrder('till'), items.includes('till') && !items.includes('cashier'));
    if (day.canOrder('till')) assert.ok(day.order('till'));
    assert.equal(day.staff.filter(s => s.lunch === 'cash').length, day.sim.view().registers);
    for (const person of day.staff) {
      if (['teach', 'assist', 'split'].includes(person.lesson)) assert.notEqual(person.lunch, 'cash');
    }
  }
});

test('orders preserve earlier service, apply once, respect two slots, and replay at fractional times', () => {
  const day = atLunch(['till', 'tables']);
  day.advance(324.125);
  const before = day.sim.report().students.filter(s => s.paid !== null).map(s => s.paid);
  const keeper = () => day.staff.find(s => s.id === 'keeper');
  const initialEnergy = keeper().energy;
  assert.ok(day.order('till'));
  assert.equal(keeper().lunch, 'cash');
  assert.equal(keeper().energy, initialEnergy - 25);
  assert.equal(day.sim.view().registers, 2);
  assert.equal(day.order('till'), false);
  assert.equal(day.remaining, 1);
  day.advance(90.625);
  assert.ok(day.order('hall'));
  assert.equal(day.sim.view().seats, 60);
  assert.equal(day.cash, 2160 - 600 - 350 - 80);
  assert.equal(day.order('extend'), false);
  assert.equal(day.remaining, 0);
  assert.deepEqual(day.orders, [{ key: 'till', time: 324.125 }, { key: 'hall', time: 414.75 }]);
  assert.deepEqual(day.sim.report().students.filter(s => s.paid !== null && s.paid < 324.125).map(s => s.paid), before);
  day.advance(1);
  const restored = roundTrip(day);
  const sim = LunchSim.restore(day.sim.save());
  day.advance(900);
  while (restored.phase === 'lunch') restored.advance(4);
  assert.deepEqual(day.report(), restored.report());
  assert.deepEqual(day.sim.report(), sim.advance(900).report());
  assert.ok(day.report().eaten > 55);
  assert.equal(day.phase, 'report');
  assert.equal(day.order('till'), false);
  roundTrip(day);
});

test('extension changes both bells only if requested before the first and costs 360 pupil-minutes', () => {
  const day = atLunch(['early']);
  assert.equal(day.sim.duration, 1200);
  assert.ok(day.advance(899.9).order('extend'));
  assert.equal(day.sim.duration, 1380);
  assert.equal(day.order('extend'), false);
  const report = day.advance(1380).report();
  assert.equal(report.amina.deadline, 1080);
  assert.equal(report.students[119].deadline, 1380);
  assert.equal(report.lost.extend, 360);
  assert.equal(report.lost.early, 100);
  assert.equal(atLunch(['early']).advance(900).order('extend'), false);
  roundTrip(day);
});

test('five lessons reconcile pupil-minutes, personal lateness and practice losses', () => {
  for (const [method, items, practice] of [
    ['share', [], 300], ['assist', ['teacher'], 100], ['split', ['teacher', 'room'], 0]
  ]) {
    const r = atLunch(items, method).advance(900).report();
    assert.equal(r.lessons, 5);
    assert.equal(r.planned, 27000);
    assert.equal(r.eaten, 55);
    assert.equal(r.late, 4);
    assert.equal(r.lateMinutes.reduce((a, b) => a + b), 4);
    assert.deepEqual(r.lost, { practice, early: 0, late: 4, extend: 0, absence: 0, fatigue: 0 });
    assert.equal(r.actual, r.planned - practice - 4);
    assert.equal(r.learning, Math.round(1000 * r.actual / r.planned) / 10);
    for (const s of r.students) assert.equal(s.lateMinutes, s.reason === 'late' ? 1 : 0);
    assert.ok(r.energy > 0 && r.energy <= 100);
  }
});
