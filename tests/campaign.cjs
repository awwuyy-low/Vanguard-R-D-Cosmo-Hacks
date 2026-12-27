const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(4500);
  await p.context().setOffline(true);
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href+'?lang=en');
  const go=async (...ids)=>{for(const id of ids)await p.locator('[data-act="d-'+id+'"]:visible').last().click()};
  const modal=async()=>{
    const s=await p.locator('dialog[open]').innerText();
    assert.doesNotMatch(s,/NaN|undefined|\[object|[а-яё]/i);
    return s;
  };
  const buy=async (category,k)=>go(category,'buy-'+k,'apply-'+k);
  await go('guide');await modal();await go('back');
  await buy('build','till');await buy('build','tables');
  for(let i=0;i<5;i++){
   if(i){await go('proceed');await modal();await go('back')}
   await p.reload();
   assert.match(await p.locator('#header').innerText(),new RegExp((i+1)+'/5'));
   await buy('hire','cashier'); await buy('schedule','early');
   await go('start','ring','skip');await modal();
   await go(i?'choose-auto':'choose-share','skip','lunch','skip','skip');
   await modal();await go('trial');assert.match(await modal(),/120|12:00/);
   await go('report','board');console.log((await modal()).split('\n').slice(0,3));
   if(i<4)await go('report');
  }
  assert.match(await modal(),/You win/);
  await p.reload();await go('final');assert.match(await modal(),/You win/);
  await go('reset','fresh');assert.match(await p.locator('#header').innerText(),/Monday/);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

