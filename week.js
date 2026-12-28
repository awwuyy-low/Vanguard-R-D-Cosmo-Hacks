// Five school days. Both directors use the same transitions and event calendar.
(() => {
  'use strict';
  const Day = typeof window !== 'undefined' ? window.SchoolDay : require('./day.js');
  const tenth = value => Math.round(value * 10) / 10;

  class SchoolWeek {
    static calendar(seed) { return Day.calendar(seed); }

    static next(day) {
      if (!day) return new Day();
      if (day.phase !== 'report' || day.index >= 4) return null;
      const { till, tables, room } = day.items;
      // Permanent staff recover 28 energy overnight. A fresh daily hire
      // cannot overwrite an incumbent's fatigue or carry into tomorrow.
      const residual = {};
      for (const person of day.staff) {
        if (!person.id.startsWith('extra') && person.energy < 72) {
          residual[person.id] = 72 - person.energy;
        }
      }
      return new Day({
        index: day.index + 1, opening: day.cash, residual,
        seed: day.seed, extensions: day.extensions + Number(day.orders.some(o => o.key === 'extend')),
        owned: { till, tables, room, passage: day.owned.passage || day.corridor }
      });
    }

    static admin(seed = 0) {
      const days = [];
      let yesterday = null;
      for (let day = new Day({ seed }); day; day = this.next(day)) {
        // This policy looks only at completed days. Buying a till once is
        // distinct from assigning a cashier to operate it each morning.
        if (yesterday?.peak.cash && !day.owned.till) day.toggle('till');
        if (day.items.till) day.toggle('cashier');
        if (yesterday?.peak.seats && !day.owned.tables) day.toggle('tables');
        day.startLessons();
        day.advance(6000);
        day.decide(day.index === 0 ? 'share' : 'auto');
        day.advance(6600);
        day.startLunch();
        day.advance(day.sim.duration);
        if (day.items.till && day.items.tables && day.sim.peak.kitchen) day.planCorridor(true);
        days.push(day);
        yesterday = day.report();
      }
      return days;
    }

    static score(days) {
      if (!days.length || days.length > 5 ||
          days.some((d, i) => d.phase !== 'report' || d.index !== i || d.seed !== days[0].seed)) {
        throw new RangeError('Expected consecutive completed school days starting on Monday');
      }
      const reports = days.map(day => day.report());
      const sum = fn => reports.reduce((acc, r) => acc + fn(r), 0);
      const learning = 100 * sum(r => r.actual) / sum(r => r.planned);
      const food = 100 * sum(r => r.eaten) / (120 * days.length);
      const wellbeing = sum(r => r.wellbeing) / days.length;
      const energy = sum(r => r.energy) / days.length;
      const total = learning * 0.35 + food * 0.30 + wellbeing * 0.20 + energy * 0.15;
      const groups = Array.from({ length: 6 }, (_, group) =>
        tenth(100 * sum(r => r.groups[group]) / (20 * days.length)));
      const cash = days[days.length - 1].cash;
      return {
        learning: tenth(learning), food: tenth(food), wellbeing: tenth(wellbeing),
        energy: tenth(energy), total: tenth(total), groups, cash,
        eligible: days.length === 5 && cash >= 0 && groups.every(value => value >= 80)
      };
    }
  }

  if (typeof window !== 'undefined') window.SchoolWeek = SchoolWeek;
  if (typeof module !== 'undefined' && module.exports) module.exports = SchoolWeek;
})();
