// Standalone school planner. Times inside the model are exact integer ticks.
(() => {
  'use strict';

  const bounds = {
    students: [1, 3000], minutes: [5, 60], seats: [1, 1500],
    tills: [1, 20], rate: [1, 60], kitchen: [1, 200],
    eat: [1, 30], waves: [1, 5], gap: [1, 20]
  };
  const stages = ['kitchen', 'cash', 'seats'];
  const tenth = x => Math.round(x * 10) / 10;
  function check(config) {
    for (const [key, [lo, hi]] of Object.entries(bounds)) {
      const n = config?.[key];
      if (!Number.isInteger(n) || n < lo || n > hi) {
        throw new RangeError(key + ' must be an integer in [' + lo + ', ' + hi + ']');
      }
    }
  }

  // FCFS at each stage. Arrivals and deadlines are nondecreasing, and all
  // servers within a stage have equal service time. Even an interrupted
  // service therefore releases its slot in assignment order. A ring of
  // release times gives the earliest available slot in constant time.
  function station(capacity, service) {
    const releases = new Int32Array(capacity);
    let next = 0;
    return (arrival, deadline) => {
      const start = Math.max(arrival, releases[next]);
      const stop = Math.min(start + service, deadline);
      releases[next] = stop;
      next = (next + 1) % capacity;
      return start;
    };
  }

  // Occupancy and waiting intervals are half-open. A service completed
  // exactly at a bell counts, and the pupil releases the slot immediately.
  function simulate(c, collect = false, unlimited = '') {
    const ticks = c.rate * c.kitchen;
    const eatTime = c.eat * ticks;
    const duration = (c.waves - 1) * c.gap + c.minutes;
    const kitchen = station(unlimited === 'kitchen' ? c.students : 1, c.rate);
    const cash = station(unlimited === 'cash' ? c.students : c.tills, c.kitchen);
    const seats = station(unlimited === 'seats' ? c.students : c.seats, eatTime);
    const timeline = collect && Array.from({length:duration + 1}, (_, minute) =>
      ({minute, kitchen:0, cash:0, seats:0, occupied:0, eaten:0}));
    const lines = collect && Object.fromEntries(stages.map(k =>
      [k, {ends:[], freed:0, wait:0, peak:0}]));
    const groups = [];
    const minuteAt = t => Math.ceil(t / ticks);
    function interval(key, begin, end) {
      if (end <= begin) return;
      timeline[minuteAt(begin)][key]++;
      timeline[minuteAt(end)][key]--;
      if (key === 'occupied') return;
      const q = lines[key];
      q.wait += end - begin;
      // Exact peak, including queues that last less than a minute.
      while (q.freed < q.ends.length && q.ends[q.freed] <= begin) q.freed++;
      q.ends.push(end);
      q.peak = Math.max(q.peak, q.ends.length - q.freed);
    }
    let eaten = 0, unserved = 0, noSeat = 0, unfinished = 0;
    for (let i = 0; i < c.waves; i++) {
      const size = Math.floor(c.students / c.waves) + Number(i < c.students % c.waves);
      const start = i * c.gap;
      const begin = start * ticks, end = (start + c.minutes) * ticks;
      const before = eaten;
      for (let j = 0; j < size; j++) {
        const prep = kitchen(begin, end);
        if (collect) interval('kitchen', begin, prep);
        const tray = prep + c.rate;
        if (tray >= end) { unserved++; continue; }
        const checkout = cash(tray, end);
        if (collect) interval('cash', tray, checkout);
        const paid = checkout + c.kitchen;
        if (paid > end) { unserved++; continue; }
        const sit = seats(paid, end);
        if (collect) interval('seats', paid, sit);
        if (sit >= end) { noSeat++; continue; }
        const finish = sit + eatTime;
        if (collect) interval('occupied', sit, Math.min(end, finish));
        if (finish > end) { unfinished++; continue; }
        eaten++;
        if (collect) timeline[minuteAt(finish)].eaten++;
      }
      if (collect) groups.push({students:size, eaten:eaten-before,
        percent:size ? tenth(100 * (eaten-before) / size) : 0,
        start, end:start+c.minutes});
    }
    if (!collect) return eaten;
    const fields = [...stages, 'occupied', 'eaten'];
    for (let i = 1; i <= duration; i++) {
      for (const k of fields) timeline[i][k] += timeline[i-1][k];
    }
    let bottleneck = 'none';
    if (eaten < c.students) {
      if (eaten === 0) bottleneck = 'time';
      else {
        // Compare independent capacity changes, retaining the original
        // per-pupil service time and every other constraint.
        const rates = {kitchen:c.kitchen, cash:c.rate*c.tills, seats:c.seats/c.eat};
        const effects = stages.map(k => ({
          key:k, gain:simulate(c, false, k)-eaten, rate:rates[k], wait:lines[k].wait
        }));
        effects.sort((a,b) => b.gain-a.gain || a.rate-b.rate || b.wait-a.wait);
        bottleneck = effects[0].key;
      }
    }
    return {
      students:c.students, eaten, percent:tenth(eaten*100/c.students),
      missed:c.students-eaten, unserved, noSeat, unfinished,
      avgWait:tenth(stages.reduce((acc,k) => acc+lines[k].wait,0)/ticks/c.students),
      peak:Object.fromEntries(stages.map(k => [k,lines[k].peak])),
      bottleneck, duration, timeline, groups
    };
  }

  function run(config) {
    check(config);
    return simulate(config, true);
  }

  function minSeats(config, targetPercent = 80) {
    check(config);
    if (!Number.isFinite(targetPercent) || targetPercent < 0 || targetPercent > 100) {
      throw new RangeError('targetPercent must be between 0 and 100');
    }
    const reaches = seats => simulate({...config, seats}) * 100 / config.students >= targetPercent;
    // Extra seats cannot delay any pupil in the ordered stream.
    let lo = 1, hi = Math.min(bounds.seats[1], config.students);
    if (!reaches(hi)) return null;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (reaches(mid)) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }

  const SchoolLab = Object.freeze({run, minSeats});
  if (typeof window !== 'undefined') window.SchoolLab = SchoolLab;
  if (typeof module !== 'undefined' && module.exports) module.exports = SchoolLab;
})();
