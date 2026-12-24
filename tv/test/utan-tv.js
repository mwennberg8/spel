/* Spelet utan tv ska fungera som förut: Visa svaret, stöld, vinnare, och inga anrop till något på hemnätet.
     TZ=UTC node tv/test/utan-tv.js */
const { chromium } = require('playwright');
const path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch(), fel = [], anrop = [];
  const p = await (await b.newContext({ viewport:{ width:360, height:780 }, isMobile:true, hasTouch:true })).newPage();
  p.on('pageerror', e => fel.push(e.message)); p.on('request', r => { if (r.url().startsWith('http:')) anrop.push(r.url()); });
  await p.goto('file://' + path.resolve(__dirname, '../../index.html'));
  const t = s => p.locator(s).first().click(), text = () => p.innerText('body');
  await p.evaluate(() => { window.spelat = []; Ljud.spela = n => spelat.push(n); }); const hort = async (...n) => { assert.deepEqual(await p.evaluate(() => spelat.splice(0)), n); };
  await t('[data-act=start]'); await p.evaluate(() => { S.dbl = [['5-1','5-2'],['5-1','5-2']]; S.spec = [{}, {}]; });
  assert.ok((await p.innerText('main')).includes('Spelare 1 frågar'));
  await t('#cell-0-0'); const a = await p.evaluate(() => S.game.rounds[0][0].q[0][1]);
  assert.ok(!(await p.innerText('#modal')).includes('Svar:')); assert.equal(await p.locator('[data-act=dres]').count(), 0);
  for (const [svar, dolda] of [['Tyskland', 4], ['2010', 2], ['7', 1], ['Karl XII', 4], ['Utvandrarna (Utvandrarserien)', 6]]) { const l = await p.evaluate(x => ledtrad(x), svar); assert.equal([...l].filter(x => x === '_').length, dolda, svar + ' ' + l); }
  await hort('fraga'); await p.evaluate(() => { T.left = 2.3; }); await p.waitForTimeout(2700); await hort('tick', 'tick', 'tidslut');
  await t('[data-act=reveal]'); await p.waitForTimeout(450); assert.ok(!(await p.innerText('#modal')).includes('Svar:')); await t('[data-act=reveal]'); assert.ok((await p.innerText('#modal .atext')).includes(a)); assert.equal(await p.locator('.barahar').count(), 0);
  assert.equal(await p.locator('[data-act=slangq]').count(), 1);
  await t('[data-act=dres][data-v="0"]'); assert.ok((await text()).toLowerCase().includes('stöld')); assert.ok(!(await p.innerText('#modal')).includes('Svar:'));
  await hort('stold'); await t('[data-act=stold][data-v="1"]'); await hort('ratt'); assert.deepEqual(await p.evaluate(() => S.scores), [0, 0, 50, 0, 0, 0]);
  assert.equal(await p.locator('main .banner').count(), 0);
  await p.evaluate(() => { S.round = 1; S.used[1] = Array(30).fill('x'); render(); });
  assert.ok((await text()).includes('Sista omgången är klar!')); await t('main [data-act=next]');
  assert.ok((await text()).toLowerCase().includes('vinner med 50 poäng')); await hort('vinst');
  await p.evaluate(() => { S.screen = 'final-q'; S.t = Date.now(); localStorage.setItem('fragekampen-v3', JSON.stringify(S)); }); await p.reload();
  assert.equal(await p.evaluate(() => S.screen), 'end'); await p.evaluate(() => { window.spelat = []; Ljud.spela = n => spelat.push(n); });
  await t('#tools [data-v=installningar]'); await t('[data-act=ljud]'); await p.evaluate(() => ljud('ratt')); await hort(); await t('[data-act=ljud]'); await hort('ratt'); await t('[data-act=view][data-v=""]');
  await t('#tools [data-v=tv]'); assert.ok((await text()).includes('mwennberg8.github.io/spel/tv.apk'));
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.waitForTimeout(5500);
  assert.deepEqual(fel, []); assert.deepEqual(anrop, []);
  await b.close(); console.log('Spelet utan tv fungerar som förut');
})().catch(e => { console.error('MISSLYCKADES:', e.message); process.exit(1); });
