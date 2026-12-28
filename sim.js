// Lunch Rush. One tick is one school second. No renderer, wall clock or RNG
// participates in the simulation, so a replay needs only its start and time.
(() => {
  'use strict';
  const SIZE = 120;
  const BREAK = 900;
  const EARLY = 300;
  const EATING = 300;
  const stations = () => ({ kitchen: 0, cash: 0, seats: 0 });

  function pupil(id, early, wide, event) {
    const group = Math.floor(id / 20);
    // Spread the classes across the same corridor. Amina is near the middle
    // of her class, not permanently first just because her ID is zero.
    const order = (id + 11) % 20;
    const release = early && group !== 0 ? EARLY : 0;
    const walk = 20 + group * 2 + (id * 17 + 3) % 9 + (wide ? -8 : event === 'rain' ? 15 : 0);
    const depart = release + 11 * order;
    return {
      id, group, order, walk, depart, deadline: release + BREAK, waitSeconds: 0,
      stage: 'class', since: 0, until: depart, seat: -1, lane: -1,
      arrive: null, food: null, paid: null, seated: null, finished: null, back: null
    };
  }

  function reason(s) {
    if (s.arrive === null) return 'class';
    if (s.food === null) return 'kitchen';
    if (s.paid === null) return 'cash';
    if (s.seated === null) return 'seats';
    if (s.finished === null) return 'eat';
    return s.back === null ? 'late' : 'ok';
  }

  class LunchSim {
    constructor(choice = 'base', {
      seats = choice === 'tables' ? 48 : 36, guests = 0, stock = SIZE + guests,
      registers = choice === 'cash' ? 2 : 1, wide = false, dayIndex = 0, tillDelay = 0, event = 'none'
    } = {}) {
      if (!['base', 'tables', 'cash', 'early'].includes(choice)) throw new RangeError('Unknown lunch plan');
      if (![0, 20].includes(guests) || ![seats, stock].every(n => Number.isSafeInteger(n) && n >= 0 && n <= SIZE + guests)) {
        throw new RangeError('Invalid capacity');
      }
      this.choice = choice;
      if (registers !== 1 && registers !== 2) throw new RangeError('Expected one or two tills');
      if (!Number.isSafeInteger(tillDelay) || tillDelay < 0) throw new RangeError('Invalid service delay');
      this.options = { seats, stock, registers, guests, wide, dayIndex, tillDelay, event };
      this.orders = [];
      this.duration = BREAK + (choice === 'early' ? EARLY : 0);
      this.time = 0;
      this.tick = 0;
      this.stock = stock;
      this.students = Array.from({ length: SIZE + guests }, (_, id) => pupil(id, choice === 'early', wide, event));
      this.chairs = Array(seats).fill(null);
      this.lanes = Array(registers).fill(null);
      this.cook = null;
      this.lines = { kitchen: [], cash: [], seats: [] };
      this.peak = stations();
      this.waited = stations();
      this.arrivals = stations();
      this.served = stations();
      this.eaten = 0;
      this.guestEaten = 0;
      this._step();
    }

    get done() { return this.time >= this.duration; }

    advance(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Expected a non-negative time step');
      const next = Math.min(this.duration, this.time + seconds);
      // Suppress floating-point drift when a tick is split across frames.
      this.time = Math.abs(next - Math.round(next)) < 1e-9 ? Math.round(next) : next;
      while (this.tick < Math.floor(this.time)) {
        this.tick++;
        this._step();
      }
      return this;
    }

    save() {
      return {
        choice: this.choice, options: { ...this.options }, time: this.time,
        orders: this.orders.map(order => ({ ...order }))
      };
    }

    static restore({ choice, options, time, orders = [] }) {
      const sim = new LunchSim(choice, options);
      for (const order of orders) {
        sim.advance(order.time - sim.time);
        if (!sim.order(order.key)) throw new RangeError('Invalid lunch order');
      }
      return sim.advance(time - sim.time);
    }

    // The day controller checks staffing and costs. This layer only applies
    // the physical change here and now, keeping all past service times intact.
    order(key) {
      if (this.done || this.orders.some(order => order.key === key)) return false;
      if (key === 'extend' && this.time < BREAK) {
        this.duration += 180;
        for (const s of this.students) s.deadline += 180;
      } else if (key === 'hall' && this.chairs.length <= SIZE - 12) {
        this.chairs.push(...Array(12).fill(null));
      } else if (key === 'till' && this.lanes.length === 1) {
        this.lanes.push(null);
      } else return false;
      this.orders.push({ key, time: this.time });
      if (this.time === this.tick) this._dispatch();
      return true;
    }

    _move(s, stage, duration) {
      if (s.until === Infinity) s.waitSeconds += this.tick - s.since;
      s.stage = stage;
      s.since = this.tick;
      s.until = this.tick + duration;
    }

    _join(s, station) {
      this.lines[station].push(s);
      this.arrivals[station]++;
      this._move(s, station === 'seats' ? 'wait' : station, Infinity);
    }

    _finishStep(s) {
      const t = this.tick;
      switch (s.stage) {
        case 'class':
          this._move(s, 'walk', s.walk);
          break;
        case 'walk':
          s.arrive = t;
          this._join(s, 'kitchen');
          break;
        case 'kitchen':
          this.cook = null;
          this.served.kitchen++;
          s.food = t;
          this._move(s, 'toCash', this.options.wide ? 4 : 8);
          break;
        case 'toCash':
          this._join(s, 'cash');
          break;
        case 'cash':
          this.lanes[s.lane] = null;
          s.lane = -1;
          this.served.cash++;
          s.paid = t;
          this._join(s, 'seats');
          break;
        case 'toSeat':
          this.served.seats++;
          s.seated = t;
          this._move(s, 'eat', EATING);
          break;
        case 'eat':
          this.chairs[s.seat] = null;
          s.finished = t;
          if (s.id < SIZE) this.eaten++;
          else this.guestEaten++;
          this._move(s, 'return', s.walk);
          break;
        case 'return':
          s.back = t;
          this._move(s, 'done', Infinity);
          break;
      }
    }

    _step() {
      const { kitchen, cash, seats } = this.lines;
      // The queues at the start of the elapsed second accrue the wait.
      for (const key in this.lines) this.waited[key] += this.lines[key].length;
      for (const s of this.students) if (s.until === this.tick) this._finishStep(s);

      // The early group has its own bell. Close any unfinished trips there
      // (including in a zero-capacity stress test), preserving their history.
      if (this.choice === 'early' && this.tick === this.students[0].deadline) {
        for (const s of this.students) {
          if (s.group !== 0 || s.stage === 'done') continue;
          for (const line of [kitchen, cash, seats]) {
            const index = line.indexOf(s);
            if (index !== -1) line.splice(index, 1);
          }
          if (s === this.cook) this.cook = null;
          if (s.lane !== -1) this.lanes[s.lane] = null;
          if (this.chairs[s.seat] === s) this.chairs[s.seat] = null;
          s.lane = -1;
          this._move(s, 'done', Infinity);
        }
      }
      if (this.tick === this.duration) return;
      this._dispatch();
    }

    _dispatch() {
      const { kitchen, cash, seats } = this.lines;
      // Reserve at dispatch, not arrival. Two simultaneous requests therefore
      // cannot be sent to the same chair or claim the same remaining portion.
      if (!this.cook && kitchen.length && this.stock > 0) {
        this.cook = kitchen.shift();
        this.stock--;
        this._move(this.cook, 'kitchen', this.options.event === 'delivery' ? 6 : 5);
      }
      for (let i = 0; i < this.lanes.length && cash.length; i++) {
        if (this.lanes[i]) continue;
        const s = this.lanes[i] = cash.shift();
        s.lane = i;
        this._move(s, 'cash', 10 + (i === 1 ? this.options.tillDelay : 0));
      }
      while (seats.length) {
        const index = this.chairs.indexOf(null);
        if (index === -1) break;
        const s = this.chairs[index] = seats.shift();
        s.seat = index;
        this._move(s, 'toSeat', (this.options.wide ? 6 : 9) + index % 4);
      }
      for (const key in this.lines) this.peak[key] = Math.max(this.peak[key], this.lines[key].length);
    }

    _slot(s) {
      const { kitchen, cash, seats } = this.lines;
      const kitchenBusy = this.cook ? 1 : 0;
      switch (s.stage) {
        case 'walk': return kitchen.length + kitchenBusy;
        case 'kitchen': return s === this.cook ? 0 : kitchen.indexOf(s) + kitchenBusy;
        case 'toCash': return cash.length + this.lanes.filter(Boolean).length;
        case 'cash': return s.lane >= 0 ? s.lane : cash.indexOf(s) + this.lanes.length;
        case 'wait': return seats.indexOf(s);
        case 'toSeat': case 'eat': case 'return': return s.seat;
        default: return s.order;
      }
    }

    view() {
      const { kitchen, cash, seats } = this.lines;
      return {
        choice: this.choice, time: this.time, duration: this.duration, done: this.done,
        dayIndex: this.options.dayIndex, wide: this.options.wide, event: this.options.event,
        hall: this.orders.some(o => o.key === 'hall'),
        guests: this.options.guests, guestEaten: this.guestEaten,
        eaten: this.eaten, stock: this.stock, seats: this.chairs.length,
        free: this.chairs.filter(s => !s).length, registers: this.lanes.length,
        queues: { kitchen: kitchen.length, cash: cash.length, seats: seats.length },
        students: this.students.map(s => ({
          id: s.id, group: s.group, order: s.order, stage: s.stage,
          slot: this._slot(s), seat: s.seat, lane: s.lane,
          progress: (this.time - s.since) / (s.until - s.since)
        }))
      };
    }

    report() {
      const groups = Array(6).fill(0);
      let unserved = 0, unfinished = 0, late = 0;
      // Visitors use the same FIFO queues and seats, but do not belong to
      // a class or affect pupil-specific denominators and tardiness.
      const students = this.students.slice(0, SIZE).map(s => {
        const { id, group, depart, deadline, arrive, food, paid, seated, finished, back } = s;
        if (paid === null) unserved++;
        else if (finished === null) unfinished++;
        else {
          groups[group]++;
          if (back === null) late++;
        }
        const waiting = s.until === Infinity && s.stage !== 'done' ? this.tick - s.since : 0;
        return { id, group, depart, deadline, arrive, food, paid, seated, finished, back,
          waitSeconds: s.waitSeconds + waiting, reason: reason(s) };
      });
      const wait = stations();
      for (const key in wait) wait[key] = Math.round(this.waited[key] / (this.arrivals[key] || 1));
      return {
        eaten: this.eaten, unserved, unfinished, late, groups, guests: this.guestEaten, guestCount: this.options.guests,
        peak: { ...this.peak }, served: { ...this.served }, wait, amina: students[0], students
      };
    }
  }

  if (typeof window !== 'undefined') window.LunchSim = LunchSim;
  if (typeof module !== 'undefined' && module.exports) module.exports = LunchSim;
})();
