// Offline browser smoke test for the whole school day and saved results.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const issues=[];
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  await p.context().setOffline(true);
  p.setDefaultTimeout(7000);
  p.on('pageerror',e=>issues.push(e.message));
  p.on('requestfailed',r=>issues.push(r.url().slice(0,150)));
  const loc=id=>p.locator('[data-act="'+id+'"]:visible').last();
  const click=async (...ids)=>{for(const id of ids)await loc(id).click()};
  const go=(...ids)=>click(...ids.map(k=>'d-'+k));
  const content=async()=>{
    const value=await p.locator('dialog[open]').innerText();
    assert.doesNotMatch(value,/undefined|NaN|\[object/);
    return value.replaceAll(' ','');
  };
  const funds=async n=>assert.equal(Number((await p.locator('#header [data-act="d-budget"]').innerText()).replaceAll(' ','')),n);
  const phase=async p0=>assert.equal(await p.locator('main').getAttribute('data-phase'),p0);
  const reload=async()=>{await p.reload();await p.evaluate(()=>document.fonts.ready)};
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
  await phase('morning');await funds(2160);
  await go('budget');assert.match(await content(),/2800/);await go('back');
  await go('build','buy-tables','apply-tables');await funds(1810);
  await go('build','buy-tables','apply-tables');await funds(2160);
  await go('build','buy-till','apply-till','hire','buy-cashier','apply-cashier');
  await go('schedule','buy-early','apply-early');await reload();await funds(1460);
  await go('start','ring','speed-4','pause');await phase('lessons');
  const clock=await p.locator('#clock').innerText();await reload();assert.equal(await p.locator('#clock').innerText(),clock);
  await go('pause');await loc('d-choose-share').waitFor({timeout:12000});await reload();
  assert.equal(await loc('d-choose-split').isDisabled(),true);
  await go('buy-teacher','apply-teacher','buy-room','apply-room','choose-split');await funds(200);
  await loc('d-lunch').waitFor({timeout:12000});await go('lunch','orders');
  assert.equal(await loc('d-order-hall').isDisabled(),true);
  assert.equal(await loc('d-order-till').isDisabled(),true);
  await go('order-extend','pause');await phase('lunch');
  await reload();await go('roster');await content();await go('back');await go('pause');
  await p.locator('main[data-phase=last]').waitFor({timeout:25000});
  await p.locator('dialog[open]').waitFor({timeout:12000});await phase('report');
  const result=await content();
  assert.match(result,/Две группы/);assert.match(result,/−360/);
  await go('trial');assert.match(await content(),/12:00/);await go('report');
  assert.equal(await content(),result);
  await go('pupils-0');
  for(let i=0;i<6;i++){await go('pupils-'+i);assert.equal(await p.locator('.person').count(),20)}
  await go('pupils-0','pupil-0');assert.match(await content(),/Амина/);
  await go('pupils-0','report','tomorrow');assert.equal(await loc('d-invest').isDisabled(),true);
  await go('keep');await click('close','settings');await go('reset','fresh');await phase('morning');
  await p.setViewportSize({width:390,height:844});await click('settings','language');await go('back');
  await go('build','buy-till','apply-till','start','ring','skip','choose-share','skip','lunch','orders','order-till','orders','order-hall');
  await go('orders');assert.equal(await loc('d-order-extend').isDisabled(),true);await go('back');
  await go('skip','skip');assert.match(await content(),/Monday · Report/);await funds(1480);
  await go('tomorrow','invest');await funds(680);await reload();await funds(680);
  await go('budget');assert.match(await content(),/Wider corridor/);
  await go('report','roster');assert.match(await content(),/Caretaker/);
  assert.deepEqual(issues,[]);
  console.log('Passed: morning, hiring and refund, automatic lessons, lab, all orders, fifth lesson, evening, 120 pupils, reload, report, trial, investment, mobile EN');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
