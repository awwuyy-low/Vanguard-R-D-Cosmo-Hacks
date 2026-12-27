const test = require('node:test');
const assert = require('node:assert/strict');
const SchoolDay = require('../day.js');

test('only an affordable evening order can debit the budget, exactly once', () => {
 for(const reserve of [false,true]){
  const d=new SchoolDay();
  assert.equal(d.planCorridor(true),false);
  if(reserve) {d.toggle('room');d.toggle('tables')}
  d.startLessons();d.advance(6000);d.decide('share');d.advance(6600);d.startLunch();d.advance(900);
  const before=d.report();
  assert.equal(d.planCorridor(true),!reserve);
  assert.equal(d.planCorridor(true),!reserve);
  assert.equal(d.cash,before.cash-(reserve?0:800));
  const copy=SchoolDay.restore(JSON.parse(JSON.stringify(d.save())));
  assert.deepEqual(d.report(),copy.report());
  copy.planCorridor(false);
  assert.deepEqual(before,copy.report());
 }
});

