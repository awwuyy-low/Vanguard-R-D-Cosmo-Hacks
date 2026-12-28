const test = require('node:test');
const assert = require('node:assert/strict');
const Lab = require('../lab.js');
const base = Object.freeze({students:450, minutes:20, seats:100, tills:2,
  rate:8, kitchen:20, eat:7, waves:1, gap:5});

test('school planner: the bell accepts a meal that finishes exactly on time', () => {
  const r = Lab.run({...base, students:5, minutes:5, seats:1, tills:1, rate:1, kitchen:1, eat:3});
  assert.equal(r.eaten,1);
  assert.equal(r.unserved,1);
  assert.equal(r.noSeat,3);
  assert.equal(r.unfinished,0);
  assert.equal(r.avgWait,2.6);
  assert.deepEqual(r.peak,{kitchen:4,cash:0,seats:2});
  assert.deepEqual(r.timeline[5],{minute:5,kitchen:0,cash:0,seats:0,occupied:0,eaten:1});
});

test('school planner: independent waves, shared capacity and a longer lunch window', () => {
  const one=Lab.run(base), three=Lab.run({...base,waves:3}), five=Lab.run({...base,waves:5});
  assert.deepEqual(one,Lab.run(base));
  assert.deepEqual([one.eaten,three.eaten,five.eaten],[194,292,450]);
  assert.deepEqual(three.groups.map(g=>g.eaten),[150,112,30]);
  assert.equal(five.duration,40);
  assert.equal(Lab.minSeats(base),null);
  assert.equal(Lab.minSeats({...base,waves:5}),81);
  assert.equal(five.bottleneck,'none');
  const isolated=Lab.run({...base,students:11,minutes:7,waves:3,gap:10,seats:1,eat:5});
  assert.deepEqual(isolated.groups.map(g=>[g.students,g.eaten]),[[4,1],[4,1],[3,1]]);
  const sparse=Lab.run({...base,students:2,waves:4});
  assert.deepEqual(sparse.groups.map(g=>g.students),[1,1,0,0]);
  assert.equal(sparse.timeline.at(-1).minute,sparse.groups.at(-1).end);
});

test('school planner: throughput limits, time and minimum seats', () => {
  const c={...base,students:10,minutes:5,tills:1,rate:10,kitchen:10,eat:4};
  assert.equal(Lab.minSeats(c),8);
  assert.equal(Lab.minSeats(c,90),9);
  assert.equal(Lab.minSeats(c,91),null);
  assert.equal(Lab.run({...c,rate:2}).bottleneck,'cash');
  assert.equal(Lab.run({...c,kitchen:2}).bottleneck,'kitchen');
  assert.equal(Lab.run({...c,seats:1}).bottleneck,'seats');
  assert.equal(Lab.run({...c,eat:5}).bottleneck,'time');
  assert.equal(Lab.minSeats({...c,eat:5},1),null);
  assert.equal(Lab.run({...c,students:3,seats:2}).percent,66.7);
  assert.equal(Lab.minSeats({...c,students:3},66.7),3);
  assert.equal(Lab.minSeats({...c,students:3},0),1);
});

test('school planner: config and percentage bounds', () => {
  for(const k in base) for(const bad of [0,-1,1.5,'12',NaN,null,Infinity,5000]) {
    assert.throws(()=>Lab.run({...base,[k]:bad}),RangeError);
  }
  for (const target of [-0.01,100.01,NaN,'100']) {
    assert.throws(()=>Lab.minSeats(base,target),RangeError);
  }
  const high={students:3000,minutes:60,seats:1500,tills:20,rate:60,kitchen:200,eat:30,waves:5,gap:20};
  const r=Lab.run(high);
  assert.equal(r.timeline.length,141);
  assert.equal(r.eaten,3000);
  assert.equal(r.timeline.at(-1).occupied,0);
});

// Slow, independent cross-check. Every pupil has a state and every tick
// handles completions, bells, arrivals and assignments in that order.
function reference(c) {
  const ticks=c.rate*c.kitchen;
  const stages=['kitchen','cash','seats'];
  const capacity=[1,c.tills,c.seats], span=[c.rate,c.kitchen,c.eat*ticks];
  const blocked=[0,0,0], peak={kitchen:0,cash:0,seats:0};
  const people=[], timeline=[];
  let eaten=0, wait=0;
  for(let t=0;t<=(c.minutes+(c.waves-1)*c.gap)*ticks;t++){
    for(const p of people){
      if(p.failed) continue;
      if(p.done===t){
        p.stage++;
        p.done=null;
        if(p.stage===3) eaten++;
      }
      if(p.end===t && p.stage<3) p.failed=true;
    }
    const id=t/(c.gap*ticks);
    if(Number.isInteger(id)&&id<c.waves){
      const count=Math.floor(c.students/c.waves)+Number(id<c.students%c.waves);
      for(let j=0;j<count;j++)people.push({end:t+c.minutes*ticks,stage:0,done:null});
    }
    const point={minute:t/ticks,eaten};
    stages.forEach((name,i)=>{
      const here=people.filter(p=>!p.failed && p.stage===i);
      let busy=here.filter(p=>p.done!==null).length;
      for(const p of here){
        if(busy===capacity[i])break;
        if(p.done===null){p.done=t+span[i];busy++}
      }
      if(i===2)point.occupied=busy;
      point[name]=here.length-busy;
      peak[name]=Math.max(peak[name],point[name]);
      wait+=point[name];
    });
    if(t%ticks===0)timeline.push(point);
  }
  for(const p of people)if(p.failed)blocked[p.stage<2?0:p.done===null?1:2]++;
  return {eaten,peak,timeline,avgWait:Math.round(10*wait/ticks/c.students)/10,blocked};
}

test('school planner: overlap, queue peaks and abandonment agree with a tick-by-tick model',()=>{
  for(let i=0;i<24;i++){
    const c={students:14+i,minutes:5+i%5,seats:1+(i*7)%15,tills:1+i%3,rate:1+i%4,
      kitchen:1+(i*3)%7,eat:1+(i*4)%7,waves:1+i%5,gap:1+i%3};
    const {timeline,peak,eaten,avgWait,unserved,noSeat,unfinished}=Lab.run(c);
    assert.deepEqual({timeline,peak,eaten,avgWait,blocked:[unserved,noSeat,unfinished]},reference(c));
    const target=i*4;
    let first=null;
    for(let seats=1;seats<=c.students;seats++){
      if(100*Lab.run({...c,seats}).eaten/c.students>=target){first=seats;break}
    }
    assert.equal(Lab.minSeats(c,target),first);
  }
});
