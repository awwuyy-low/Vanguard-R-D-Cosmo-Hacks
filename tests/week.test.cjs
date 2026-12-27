const { test } = require('node:test');
const assert = require('node:assert/strict');
const Day = require('../day.js');
const Week = require('../week.js');

function play(day, { morning = [], mid = [], orders = [], step = 1200, passage = false } = {}) {
  for (const key of morning) assert.ok(day.toggle(key));
  assert.ok(day.startLessons());
  day.advance(6000);
  for (const key of mid) assert.ok(day.toggle(key));
  assert.ok(day.decide(day.index ? 'auto' : 'share'));
  day.advance(6600);
  assert.ok(day.startLunch());
  for (const key of orders) assert.ok(day.order(key));
  while (day.phase === 'lunch') day.advance(step);
  if (passage) assert.ok(day.planCorridor(true));
  return day;
}

function week(plan) {
  const days = [];
  for (let d = new Day(); d; d = Week.next(d)) days.push(play(d, plan(d.index)));
  return days;
}

function reload(day) {
  const d = Day.restore(JSON.parse(JSON.stringify(day.save())));
  assert.deepEqual(d.view(), day.view());
  assert.deepEqual(d.report(), day.report());
  return d;
}

test('ownership survives the night, contracts expire, passage starts on the next morning only', () => {
  const mon = play(new Day(), { morning: ['till', 'tables', 'cashier', 'teacher', 'early'] });
  const report = mon.report();
  assert.equal(mon.cash, 950);
  assert.ok(mon.planCorridor(true));
  assert.equal(mon.cash, 150);
  assert.ok(mon.planCorridor(false));
  assert.equal(mon.cash, 950);
  assert.ok(mon.planCorridor(true));
  assert.equal(mon.sim.view().wide, false);
  assert.deepEqual(mon.report().students, report.students);
  const tue = Week.next(reload(mon));
  assert.equal(tue.opening, 150);
  assert.equal(tue.cash, 310);
  assert.deepEqual(tue.owned, { till: true, tables: true, room: false, passage: true });
  assert.equal(tue.items.early || tue.items.teacher || tue.items.cashier, false);
  assert.equal(tue.toggle('till'), false);
  assert.equal(tue.toggle('tables'), false);
  play(tue);
  assert.equal(tue.sim.view().wide, true);
  assert.equal(tue.sim.view().registers, 1);
  assert.equal(tue.report().amina.arrive, report.amina.arrive - 8);
  assert.equal(tue.planCorridor(true), false);
});

test('Tuesday cover costs time and energy; late hiring preserves lost lessons and accumulated fatigue', () => {
  const tue = () => new Day({ index: 1 });
  const absent = play(tue());
  const late = play(tue(), { mid: ['teacher'] });
  const covered = play(tue(), { morning: ['teacher', 'room'] });
  assert.equal(absent.report().lost.absence, 900);
  assert.equal(late.report().lost.absence, 360);
  assert.equal(covered.report().lost.absence, 0);
  assert.equal(covered.method, 'share');
  assert.equal(covered.staff.find(s => s.id === 't2').lesson, 'absent');
  assert.equal(covered.staff.find(s => s.id === 'extraTeacher').lesson, 'teach');
  const fatigue = [absent, late, covered].map(d => Week.next(reload(d)).fatigue);
  assert.ok(fatigue[0] > fatigue[1] && fatigue[1] > fatigue[2]);
  assert.ok(play(Week.next(absent)).report().lost.fatigue > 0);
  assert.equal(play(Week.next(covered)).report().lost.fatigue, 0);
  const partial = tue();
  partial.startLessons();
  partial.advance(6000);
  const before = partial.staff[0].energy;
  assert.ok(partial.toggle('teacher'));
  assert.equal(partial.staff[0].energy, before);
  reload(partial);
});

test('repair, classroom conflict, optional club and an exhausted reserve operator have consequences', () => {
  const repair = play(new Day({ index: 2 }), { mid: ['tables', 'till', 'cashier'], orders: ['hall'] });
  assert.equal(repair.seats, 36);
  assert.equal(repair.sim.view().seats, 48);
  assert.equal(Week.next(reload(repair)).seats, 48);
  assert.equal(new Day({ index: 2 }).seats, 24);
  assert.equal(new Day().toggle('club'), false);
  const noClub = play(new Day({ index: 3 }));
  const club = play(new Day({ index: 3 }), { mid: ['club'] });
  assert.equal(noClub.cash - club.cash, 220);
  assert.ok(club.report().wellbeing > noClub.report().wellbeing);
  assert.ok(Week.next(club).fatigue > Week.next(noClub).fatigue);
  const reserve = play(new Day(), { morning: ['till'], orders: ['till'] });
  const tired = play(Week.next(reserve), { orders: ['till'] });
  assert.ok(tired.sim.options.tillDelay > 0);
  assert.ok(tired.report().peak.cash > reserve.report().peak.cash);
  const paid = play(Week.next(reserve), { morning: ['cashier'] });
  assert.equal(paid.sim.options.tillDelay, 0);
});

test('Friday visitors really walk, queue, eat and compete for the same chairs without scoring', () => {
  const friday = new Day({ index: 4 });
  assert.equal(friday.foodCost, 280);
  assert.equal(friday.friday, friday.cash);
  friday.startLessons();
  friday.advance(6000);
  for (const key of ['till', 'tables', 'cashier']) assert.ok(friday.toggle(key));
  friday.decide('auto');
  friday.advance(6600);
  friday.startLunch();
  let sawSeatedVisitor = false;
  for (let i = 0; i < 900; i++) {
    const v = friday.advance(1).sim.view();
    assert.equal(v.students.length, 140);
    const seated = v.students.filter(s => s.stage === 'eat' || s.stage === 'toSeat');
    assert.equal(new Set(seated.map(s => s.seat)).size, seated.length);
    assert.equal(v.free + seated.length, v.seats);
    if (seated.some(s => s.group === 6)) sawSeatedVisitor = true;
    if (i === 399) reload(friday);
  }
  assert.ok(sawSeatedVisitor);
  const r = reload(friday).report();
  assert.equal(r.students.length, 120);
  assert.equal(r.eaten + r.unserved + r.unfinished, 120);
  assert.equal(r.guestCount, 20);
  assert.ok(r.guests > 0);
  assert.equal(r.served.kitchen, 140);
  assert.equal(r.groups.length, 6);
  assert.equal(r.groups.reduce((a, b) => a + b), r.eaten);
  assert.equal(r.eaten + r.guests, friday.sim.view().students.filter(s => ['return', 'done'].includes(s.stage)).length);
  assert.equal(friday.planCorridor(true), false);
  assert.equal(Week.next(friday), null);
});

test('a player following the published administration policy gets identical individual results and scores', () => {
  const ai = Week.admin();
  const mirror = week(index => ({
    morning: [[], ['till', 'cashier'], ['tables', 'cashier'], ['cashier'], ['cashier']][index],
    passage: index === 2, step: 4
  }));
  assert.deepEqual(ai.map(day => day.report()), mirror.map(day => day.report()));
  assert.deepEqual(Week.score(ai), Week.score(mirror));
  assert.equal(Week.score(ai).cash, 610);
  assert.equal(Week.score(ai).food, 63);
  assert.equal(Week.score(ai).eligible, false);
  for (const day of ai) reload(day);
});

test('weekly score rewards a balanced solution and enforces 80% in each class, even above the AI total', () => {
  const base = Week.score(Week.admin());
  const strategy = early => week(index => ({
    morning: [...(index === 0 ? ['till', 'tables'] : []), 'cashier', ...(early ? ['early'] : [])]
  }));
  const incomplete = Week.score(strategy(false));
  assert.ok(incomplete.total > base.total);
  assert.equal(incomplete.eligible, false);
  const winning = strategy(true);
  const score = Week.score(winning);
  assert.ok(score.total > base.total);
  assert.equal(score.eligible, true);
  assert.ok(score.groups.every(p => p >= 80));
  assert.equal(score.cash, 1310);
  assert.equal(score.food, 88.8);
  assert.equal(Week.score(winning.slice(0, 4)).eligible, false);
  const weighted = score.learning * 0.35 + score.food * 0.3 + score.wellbeing * 0.2 + score.energy * 0.15;
  assert.ok(Math.abs(score.total - weighted) < 0.1);
  const restored = winning.map(reload);
  assert.deepEqual(Week.score(restored), score);
});
