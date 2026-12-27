// Optional UI check. Requires playwright-core and a Chromium executable.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768}});
    page.setDefaultTimeout(4000);
    const issues=[];
    page.on('pageerror', e=>issues.push(e.message));
    page.on('requestfailed', req=>issues.push(req.url()));
    await page.context().setOffline(true);
    await page.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
    const click = id => page.locator('[data-act="'+id+'"]:visible').last().click();
    const read = id => page.locator('#'+id).innerText();
    const wait = ms => page.waitForTimeout(ms);
    const key = code => page.keyboard.press(code);
    const modal = async () => {
      const text = await read('modal');
      assert.doesNotMatch(text,/NaN|undefined/);
      return text;
    };
    await click('settings'); await click('d-training');
    assert.equal(await read('timer'),'07:20');
    for(const id of ['cash','seats','kitchen','amina']) {
      await click(id); await modal(); await key('Escape');
    }
    await click('settings'); await click('language');
    assert.match(await modal(),/Settings/);await click('sound');await key('Escape');
    await page.reload();
    assert.match(await read('header'),/Monday/);
    await click('mute');
    await click('base');await wait(700);
    await click('play');
    const timer = await read('timer');
    assert.notEqual(timer,'15:00');
    await wait(160); assert.equal(await read('timer'),timer);
    await page.reload();assert.equal(await read('timer'),timer);
    await click('plus');await click('minus');
    await click('finish'); assert.match(await modal(),/55/);
    await click('reset'); await click('settings'); await click('language');await key('Escape');
    for (const [index,choice,count] of [['1','cash',72],['2','tables',55],['3','early',75]]) {
      await key(index);
      await click('start-'+choice);
      await click('speed-4');
      await wait(650);
      await click('play');
      await page.locator('#seek').fill('420');
      await wait(100);
      const expected = choice==='early'?'13:00':'08:00';
      assert.equal(await read('timer'),expected);
      await page.reload();
      assert.equal(await read('timer'),expected);
      await click('play');await click('finish');
      assert.match(await modal(),/Итоги/);
      assert.equal(await page.locator('dialog .main td').last().innerText(),String(count));
      await page.reload();assert.match(await modal(),/Итоги/);
      await click('amina');assert.match(await modal(),/Путь Амины/);
      await click('result');await click('amina');await click('follow');
      await wait(250);await key('Escape');
      await click('finish');await click('reset');
      assert.equal(await read('queue'),'42');
    }
    await page.setViewportSize({width:390,height:844});await wait(250);
    await click('pick-cash');await click('start-cash');await click('speed-4');
    await page.locator('dialog[open]').waitFor({timeout:18000});
    assert.equal(await page.locator('dialog .main td').last().innerText(),'72');
    assert.deepEqual(issues,[]);
    console.log('Offline UI, all decisions, pause, save, replay, EN/RU, markers, mobile and natural ending OK');
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});

