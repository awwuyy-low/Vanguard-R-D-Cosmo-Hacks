// Each day is autonomous. The week passes in only the previous closing state.
(() => {
  'use strict';
  const Lunch = typeof window !== 'undefined' ? window.LunchSim : require('./sim.js');
  const prices = Object.freeze({
    till: 600, tables: 350, room: 1100, cashier: 100, teacher: 160, early: 0, hall: 80, extend: 0,
    corridor: 800, club: 220
  });
  const orderPrices = Object.freeze({ till: 0, hall: prices.hall, extend: 0 });
  const costs = Object.freeze({ capital: 2000, funding: 1200, salaries: 650, upkeep: 150, food: 120 * 2 });
  const net = costs.funding - costs.salaries - costs.upkeep - costs.food;
  const decisionAt = 100 * 60; // 08:30 → 10:10, after lesson two.
  const practiceLoss = Object.freeze({ split: 0, assist: 5, share: 15 });
  const keys = ['till', 'tables', 'room', 'cashier', 'teacher', 'early', 'club'];
  const lastChance = [
    ['teacher', 'room'], ['teacher'], ['teacher', 'till', 'tables', 'cashier'],
    ['teacher', 'club'], ['teacher', 'till', 'tables', 'cashier']
  ];

  class SchoolDay {
    // A seed ranks one of the 4! event orders. Unlike random draws, this
    // calendar is independent of clicks, speed, saves and the other school.
    static calendar(seed = 0) {
      if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError('Invalid calendar seed');
      if (seed === 0) return Array(5).fill('none');
      const events = ['mentor', 'grant', 'delivery', 'rain'];
      const calendar = ['none'];
      let rank = seed % 24;
      for (const stride of [6, 2, 1, 1]) {
        calendar.push(events.splice(Math.floor(rank / stride), 1)[0]);
        rank %= stride;
      }
      return calendar;
    }

    constructor({ index = 0, opening = costs.capital, owned = {}, residual = {}, seed = 0, extensions = 0 } = {}) {
      if (!Number.isInteger(index) || !lastChance[index] || !Number.isSafeInteger(opening) || opening < 0) {
        throw new RangeError('Invalid opening state');
      }
      if (!Number.isInteger(extensions) || extensions < 0 || extensions > index) throw new RangeError('Invalid extension count');
      this.index = index;
      this.seed = seed;
      this.event = SchoolDay.calendar(seed)[index];
      this.extensions = extensions;
      this.opening = opening;
      this.owned = Object.fromEntries(['till', 'tables', 'room', 'passage'].map(k => [k, !!owned[k]]));
      this.residual = { ...residual };
      this.atDecision = [];
      this.phase = 'morning';
      this.corridor = false;
      this.items = Object.fromEntries(keys.map(k => [k, !!this.owned[k]]));
      this.lessonTime = 0;
      this.method = null;
      this.sim = null;
    }

    get orders() { return this.sim ? this.sim.orders.map(o => ({ ...o })) : []; }
    get remaining() { return 2 - (this.sim?.orders.length || 0); }
    get seats() { return 36 + (this.items.tables ? 12 : 0) - (this.index === 2 ? 12 : 0); }
    get stock() { return this.index === 4 ? 140 : 120; }
    get foodCost() { return this.stock * 2; }
    get grant() { return this.event === 'grant' ? 180 : 0; }
    get extensionMood() { return this.sim?.orders.some(o => o.key === 'extend') ? 5 * this.extensions : 0; }
    get extensionEnergy() { return this.sim?.orders.some(o => o.key === 'extend') ? 4 * this.extensions : 0; }
    get fatigue() { return this.residual.t1 || 0; }
    get cash() {
      const spent = keys.reduce((sum, k) => sum + (this.items[k] && !this.owned[k] ? prices[k] : 0), 0);
      return this.opening + this.grant + net + costs.food - this.foodCost - spent - this.orders.reduce((sum, o) => sum + orderPrices[o.key], 0)
        - (this.corridor ? prices.corridor : 0);
    }
    // The forecast assumes normal protected expenses and no more purchases.
    // Both hires end tonight. No Monday purchases are charged a second time.
    get friday() { return this.cash + net * (4 - this.index); }

    planCorridor(build) {
      if (this.phase !== 'report' || typeof build !== 'boolean' || this.index === 4 || this.owned.passage) return false;
      if (build && !this.corridor && this.cash < prices.corridor) return false;
      this.corridor = build;
      return true;
    }
    get lesson() {
      return {
        time: this.lessonTime, duration: (this.items.early ? 205 : 210) * 60,
        decision: this.phase === 'lessons' && this.lessonTime === decisionAt && !this.method,
        method: this.method
      };
    }

    canToggle(key) {
      if (!keys.includes(key) || this.owned[key] || (key === 'club' && this.index !== 3)) return false;
      // The practical offers one last chance to book the lab or hire help.
      // Anything already committed at the first bell is non-refundable.
      if (this.phase !== 'morning' &&
          !(this.lesson.decision && lastChance[this.index].includes(key) && !this.items[key])) return false;
      return this.items[key] || this.cash >= prices[key];
    }
    toggle(key) {
      if (!this.canToggle(key)) return false;
      this.items[key] = !this.items[key];
      if (this.lesson.decision) this.atDecision.push(key);
      return true;
    }
    startLessons() {
      if (this.phase !== 'morning') return false;
      this.phase = 'lessons';
      return true;
    }
    canDecide(method) {
      if (!this.lesson.decision) return false;
      if (method === 'auto') return this.index !== 0;
      // Tuesday's substitute is already responsible for 6B.
      return method === 'share' || (this.index !== 1 && this.items.teacher &&
        (method === 'assist' || (method === 'split' && this.items.room)));
    }
    decide(method) {
      if (!this.canDecide(method)) return false;
      this.method = method === 'auto'
        ? ['split', 'assist', 'share'].find(m => this.canDecide(m)) : method;
      return true;
    }
    canStartLunch() {
      return this.phase === 'lessons' && !!this.method && this.lessonTime === this.lesson.duration;
    }
    startLunch() {
      if (!this.canStartLunch()) return false;
      const { early, tables } = this.items;
      const registers = this.staff.filter(s => s.lunch === 'cash').length;
      const choice = early ? 'early' : registers === 2 ? 'cash' : tables ? 'tables' : 'base';
      this.sim = new Lunch(choice, {
        seats: this.seats, registers, guests: this.stock - 120, stock: this.stock,
        dayIndex: this.index, wide: this.owned.passage, event: this.event,
        tillDelay: this.items.cashier ? 0 : Math.ceil((this.residual.keeper || 0) / 10)
      });
      this.phase = 'lunch';
      return true;
    }

    canOrder(key) {
      if (this.phase !== 'lunch' || this.sim.done || !this.remaining ||
          this.sim.orders.some(o => o.key === key)) return false;
      switch (key) {
        case 'hall': return !this.items.room && this.cash >= prices.hall;
        case 'till': return this.items.till && !this.items.cashier &&
          this.staff.some(s => s.id === 'keeper' && s.lunch === 'free');
        case 'extend': return this.sim.time < 900;
        default: return false;
      }
    }
    order(key) { return this.canOrder(key) && this.sim.order(key); }

    advance(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Expected a non-negative time step');
      if (this.phase === 'lessons') {
        const limit = this.method ? this.lesson.duration : decisionAt;
        const next = this.lessonTime + seconds;
        this.lessonTime = next >= limit - 1e-8 ? limit : next;
      } else if (this.phase === 'lunch') {
        this.sim.advance(seconds);
        if (this.sim.done) this.phase = 'report';
      }
      return this;
    }

    get staff() {
      const roster = [];
      const extensionLoad = this.extensionEnergy;
      const add = (id, lesson, lunch, fatigue) => roster.push({
        id, lesson, lunch, energy: Math.max(0, 100 - (this.residual[id] || 0) - Math.round(fatigue)
          - (lesson === 'teach' ? extensionLoad : 0))
      });
      const { early, teacher, cashier, till } = this.items;
      const ordered = key => this.sim?.orders.some(o => o.key === key);
      const atEnd = this.phase === 'report';
      const elapsed = this.sim?.time || 0;
      const beforeLunch = this.lessonTime / this.lesson.duration;
      const practical = Math.min(1, Math.max(0, (this.lessonTime - 110 * 60) / (45 * 60)));
      const beforeDecision = Math.min(1, this.lessonTime / decisionAt);
      const afterDecision = Math.max(0, (this.lessonTime - decisionAt) / (this.lesson.duration - decisionAt));
      const lateHire = this.atDecision.includes('teacher');
      // Hiring at 10:10 cannot undo the workload incurred in the first two lessons.
      const cover = this.index === 1
        ? (!teacher || lateHire ? 14 * beforeDecision : 0) + (!teacher ? 21 * afterDecision : 0)
        : 0;
      const extra = (this.method === 'share' ? 4 * practical : 0) + cover + (this.items.club && atEnd ? 16 : 0);
      // These assignments describe the whole phase. In the staggered schedule
      // the two teaching intervals overlap opposite ends of lunch.
      for (let i = 1; i <= 6; i++) {
        if (i === 2 && this.index === 1) {
          add('t2', 'absent', 'free', 0);
          continue;
        }
        const load = 16 * beforeLunch + (atEnd ? 4 : 0) + (early && this.sim ? 2 : 0);
        add('t' + i, 'teach', early ? 'teach' : 'free', load + (i === 1 ? extra : 0));
      }
      add('cook', 'prep', 'cook', 12 * beforeLunch + 14 * elapsed / 900);
      add('cashier', 'free', 'cash', 18 * elapsed / 900);
      // Cleaning the overflow room is contracted after lunch. It never
      // removes the caretaker from an active till.
      add('keeper', 'free', ordered('till') ? 'cash' : 'free',
        10 * beforeLunch + (ordered('till') ? 25 : 0));
      if (cashier) add('extraCashier', 'free', till ? 'cash' : 'free', till ? 18 * elapsed / 900 : 0);
      if (teacher && this.index === 1) {
        add('extraTeacher', 'teach', early ? 'teach' : 'free',
          lateHire ? 12 * afterDecision : 20 * beforeLunch);
      } else if (teacher) {
        const role = this.method === 'split' || this.method === 'assist' ? this.method : 'free';
        add('extraTeacher', role, 'free', role === 'free' ? 0 : 8 * practical);
      }
      return roster;
    }

    view() {
      return {
        seed: this.seed, event: this.event, extensions: this.extensions, grant: this.grant,
        index: this.index, opening: this.opening, owned: { ...this.owned }, fatigue: this.fatigue,
        seats: this.seats, stock: this.stock, foodCost: this.foodCost,
        phase: this.phase, cash: this.cash, friday: this.friday, items: { ...this.items }, corridor: this.corridor,
        lesson: this.lesson, staff: this.staff, sim: this.sim?.view() || null,
        orders: this.orders, remaining: this.remaining
      };
    }

    report() {
      if (this.phase !== 'report') return null;
      const result = this.sim.report();
      // Count each started minute late. A return walk takes as long as the
      // outward walk. Pupils who didn't finish abandon their meal at the bell.
      const lateMinutes = result.students.map(s => {
        s.lateMinutes = s.reason === 'late' ? Math.ceil((s.finished + s.arrive - s.depart - s.deadline) / 60) : 0;
        return s.lateMinutes;
      });
      const lost = {
        absence: this.index !== 1 ? 0 : 20 * (this.atDecision.includes('teacher') ? 18 : this.items.teacher ? 0 : 45),
        fatigue: 20 * Math.floor(this.fatigue / 10),
        practice: 20 * practiceLoss[this.method], early: this.items.early ? 20 * 5 : 0,
        late: lateMinutes.reduce((a, b) => a + b, 0),
        extend: this.orders.some(o => o.key === 'extend') ? 120 * 3 : 0
      };
      const planned = 120 * 5 * 45;
      const actual = planned - Object.values(lost).reduce((a, b) => a + b, 0);
      const staff = this.staff;
      const active = staff.filter(person => person.lesson !== 'absent');
      const clubBonus = this.index !== 3 ? 0 : this.items.club ? 6 : -6;
      const mentorBonus = this.event === 'mentor' && this.items.teacher ? 8 : 0;
      // The original calendar had no open exhibitions; preserve its reports.
      const labBonus = this.seed !== 0 && this.method === 'split' ? 8 : 0;
      const extensionMood = this.extensionMood;
      const moods = result.students.map(s => {
        const mood = 100 - s.waitSeconds / 16 - (s.finished === null ? 32 : 0) -
          (s.reason === 'late' ? 6 : 0) + clubBonus + mentorBonus + labBonus - extensionMood;
        return Math.max(0, Math.min(100, mood));
      });
      return {
        ...result, cash: this.cash, friday: this.friday, lessons: 5, corridor: this.corridor,
        seed: this.seed, event: this.event, grant: this.grant, mentorBonus, labBonus,
        extensionMood, extensionEnergy: this.extensionEnergy,
        planned, actual, lost, lateMinutes, learning: Math.round(1000 * actual / planned) / 10,
        wellbeing: Math.round(moods.reduce((sum, value) => sum + value, 0) / moods.length),
        energy: Math.round(active.reduce((sum, s) => sum + s.energy, 0) / active.length), staff
      };
    }

    save() {
      return {
        seed: this.seed, extensions: this.extensions,
        index: this.index, opening: this.opening, owned: { ...this.owned },
        residual: { ...this.residual }, atDecision: [...this.atDecision],
        phase: this.phase, items: { ...this.items }, lesson: this.lesson, corridor: this.corridor,
        orders: this.orders, time: this.sim?.time || 0
      };
    }
    static restore(save) {
      const { phase, items, lesson, orders = [], time = 0, corridor = false, atDecision = [] } = save;
      const day = new SchoolDay(save);
      const check = ok => { if (!ok) throw new RangeError('Invalid school day save'); };
      for (const key of keys) if (items[key] && !day.owned[key] && !atDecision.includes(key)) check(day.toggle(key));
      if (phase === 'morning') return day;
      day.startLessons();
      day.advance(lesson.time);
      for (const key of atDecision) if (items[key]) check(day.toggle(key));
      if (lesson.method) {
        check(day.decide(lesson.method));
        day.advance(lesson.time - day.lessonTime);
      }
      check(day.lessonTime === lesson.time);
      if (phase === 'lessons') return day;
      check(day.startLunch());
      for (const order of orders) {
        day.advance(order.time - day.sim.time);
        check(day.order(order.key));
      }
      day.advance(time - day.sim.time);
      check(day.phase === phase && day.sim.time === time);
      if (corridor) check(day.planCorridor(true));
      return day;
    }
  }

  Object.assign(SchoolDay, { prices, orderPrices, costs });
  if (typeof window !== 'undefined') window.SchoolDay = SchoolDay;
  if (typeof module !== 'undefined' && module.exports) module.exports = SchoolDay;
})();
