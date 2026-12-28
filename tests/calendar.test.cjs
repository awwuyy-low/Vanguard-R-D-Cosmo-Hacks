const { test } = require('node:test');
const assert = require('node:assert/strict');
const Day = require('../day.js');
const Week = require('../week.js');
const Sim = require('../sim.js');

function start(day, items = []) {
  for (const key of items) assert.ok(day.toggle(key), key);
  assert.ok(day.startLessons());
  day.advance(6000);
  assert.ok(day.decide(day.index ? 'auto' : day.canDecide('split') ? 'split' : 'share'));
  day.advance(6600);
  assert.ok(day.startLunch());
  return day;
}

function campaign(seed, strategy, step = 1380) {
  const days = [];
  for (let day = new Day({ seed }); day; day = Week.next(day)) {
    const { items, orders = [], passage } = strategy(day.index);
    start(day, items);
    for (const key of orders) assert.ok(day.order(key), key);
    while (!day.sim.done) day.advance(step);
    if (passage) assert.ok(day.planCorridor(true));
    days.push(day);
  }
  return days;
}

const supplies = i => i === 0 ? ['till', 'tables', 'cashier'] : ['cashier'];
const stagger = i => ({ items: supplies(i).concat('early') });
const overflow = i => ({ items: supplies(i), orders: i === 4 ? ['hall', 'extend'] : ['hall'] });
const replay = d => Day.restore(JSON.parse(JSON.stringify(d.save())));

test('24 calendars are reproducible and two different winning strategies work on every one', () => {
  const schedules = new Set();
  for (let seed = 1; seed <= 24; seed++) {
    const calendar = Week.calendar(seed);
    assert.equal(calendar[0], 'none');
    assert.deepEqual(calendar.slice(1).sort(), ['delivery', 'grant', 'mentor', 'rain']);
    schedules.add(calendar.join(','));
    const admin = Week.admin(seed);
    assert.deepEqual(admin.map(d => d.event), calendar);
    const opponent = Week.score(admin);
    for (const strategy of [stagger, overflow]) {
      const days = campaign(seed, strategy);
      assert.deepEqual(days.map(d => d.event), calendar);
      const score = Week.score(days);
      assert.ok(score.eligible && score.total > opponent.total, 'seed ' + seed);
    }
  }
  assert.equal(schedules.size, 24);
  assert.deepEqual(Week.calendar(0), Array(5).fill('none'));
  assert.throws(() => Week.calendar(-1));
});

test('the 2026 demonstration matches the control school under mirrored decisions and x4', () => {
  const seed = 2026;
  assert.deepEqual(Week.calendar(seed), ['none', 'grant', 'rain', 'mentor', 'delivery']);
  const admin = Week.admin(seed);
  const mirror = campaign(seed, i => ({
    items: [[], ['till', 'cashier'], ['tables', 'cashier'], ['cashier'], ['cashier']][i],
    passage: i === 2
  }), 4);
  assert.deepEqual(mirror.map(d => d.report()), admin.map(d => d.report()));
  assert.equal(Week.score(admin).total, 77.8);
  const days = campaign(seed, stagger);
  assert.deepEqual(days.map(d => d.report().eaten), [114, 114, 91, 114, 93]);
  assert.deepEqual(days.map(d => d.cash), [1110, 1350, 1410, 1470, 1490]);
  assert.equal(Week.score(days).total, 88.4);
  assert.deepEqual(Week.score(days.map(replay)), Week.score(days));
  assert.throws(() => Week.score([days[0], Week.admin(1)[1]]));
});

test('rain affects walking only without a wide passage, delayed deliveries reduce kitchen throughput', () => {
  const original = new Sim().advance(360);
  const rain = new Sim('base', { event: 'rain' }).advance(360);
  assert.equal(rain.report().amina.arrive, original.report().amina.arrive + 15);
  const covered = new Sim('base', { event: 'rain', wide: true }).advance(360);
  assert.deepEqual(covered.report(), new Sim('base', { wide: true }).advance(360).report());
  const late = new Sim('base', { event: 'delivery' }).advance(360);
  assert.ok(late.report().served.kitchen < original.report().served.kitchen);
  const foodTimes = late.report().students.map(s => s.food).filter(n => n !== null).sort((a, b) => a - b);
  assert.equal(foodTimes[10] - foodTimes[0], 60);
  const saved = Sim.restore(late.save());
  assert.deepEqual(saved.advance(540).report(), late.advance(540).report());
});

test('grant, mentor and laboratory require the matching date and actual staffing', () => {
  const day = index => new Day({ seed: 2026, index });
  assert.equal(day(1).cash, 2160 + 180);
  assert.equal(day(2).cash, 2160);
  const mentor = start(day(3), ['teacher']).advance(900).report();
  const empty = start(day(3)).advance(900).report();
  assert.equal(mentor.mentorBonus, 8);
  assert.equal(empty.mentorBonus, 0);
  assert.equal(mentor.wellbeing - empty.wellbeing, 8);
  const lab = start(day(0), ['teacher', 'room']).advance(900).report();
  assert.equal(lab.labBonus, 8);
  assert.equal(start(day(0), ['room']).advance(900).report().labBonus, 0);
  assert.equal(start(day(1), ['teacher', 'room']).advance(900).report().labBonus, 0);
});

test('a second extension has a real cost, including after a skipped day and a mid-lunch reload', () => {
  const mon = start(new Day({ seed: 2026 }));
  mon.order('extend');
  mon.advance(1080);
  assert.equal(mon.report().extensionMood, 0);
  assert.equal(mon.report().lost.extend, 360);
  const tue = start(Week.next(mon)).advance(900);
  assert.equal(tue.extensions, 1);
  assert.equal(tue.report().extensionEnergy, 0);
  const wed = start(Week.next(tue)).advance(120.25);
  assert.ok(wed.order('extend'));
  const restored = replay(wed);
  const reference = Day.restore({ ...wed.save(), extensions: 0 });
  const report = restored.advance(1080).report();
  const firstUse = reference.advance(1080).report();
  assert.deepEqual(report, wed.advance(1080).report());
  assert.equal(report.extensionMood, 5);
  assert.equal(report.extensionEnergy, 4);
  assert.equal(firstUse.wellbeing - report.wellbeing, 5);
  assert.equal(firstUse.staff[0].energy - report.staff[0].energy, 4);
  assert.equal(Week.next(restored).extensions, 2);
});

test('selective extension beats extending every day on the same calendar', () => {
  const plan = always => campaign(2026, i => ({
    items: stagger(i).items.concat(i === 1 ? ['teacher'] : i === 3 ? ['teacher', 'club'] : []),
    orders: always || i === 4 ? ['hall', 'extend'] : ['hall']
  }));
  const selective = Week.score(plan(false));
  const daily = Week.score(plan(true));
  assert.ok(selective.eligible && daily.eligible);
  assert.ok(daily.food > selective.food && selective.total > daily.total);
});

test('legacy saves without seed and extension history retain the original week', () => {
  const legacy = campaign(0, stagger);
  const restored = legacy.map(d => {
    const { seed, extensions, ...oldSave } = d.save();
    return Day.restore(oldSave);
  });
  assert.deepEqual(Week.score(restored), Week.score(legacy));
  assert.equal(Week.score(restored).total, 88.9);
  assert.deepEqual(restored.map(d => d.event), Array(5).fill('none'));
});
