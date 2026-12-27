/* Välj kategorier tillsammans: listan på tv:n, bockarna på telefonen och vad som händer med spelplanen.
     node tv/test/katval.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta, assert } = require('./hjalp.js');
kor(async () => {
  const h = await starta(), { tf, tv, tryck, bild } = h;
  await tf.evaluate(() => { S = fresh(['Markus', 'Ella', 'Olle'], 2); S.spec = [{}, {}]; S.dbl = [['5-1', '4-2'], ['5-1', '4-2']]; render(); });
  await tryck('[data-act=start]'); await h.vy('plan'); await bild(tf, 'katval-1-knapp');
  const kat = o => tf.evaluate(x => S.game.rounds[x].map(k => k.t), o), valda = () => tv.locator('.kval .vald').count(), bocka = n => tf.evaluate(t => [...document.querySelectorAll('.kbock')].find(e => e.dataset.k === t).click(), n);
  const fore = [await kat(0), await kat(1)], ids = await tf.evaluate(() => S.game.rounds[0][0].q.map(q => q[2]).join());
  await tryck('[data-act=katval]'); await h.vy('katval');
  const lista = await tf.evaluate(() => katvalLista().map(k => k.t));
  kolla(lista.length >= 40 && JSON.stringify(await tv.evaluate(() => [...document.querySelectorAll('.kval span')].map(e => e.textContent))) === JSON.stringify(lista), 'alla kategorier står på tv:n i samma ordning som på telefonen');
  kolla(!await valda() && await tf.locator('.katfot .cta').isDisabled(), 'inget är valt från början');
  await h.ryms('kategorivalet'); await bild(tv, 'katval-2-tv-tom');
  /* En som ligger på planen, en från omgång 2 och två som inte är med i spelet. */
  const ute = lista.filter(t => !fore.flat().includes(t)), val = [fore[0][0], fore[1][0], ute[0], ute[1]];
  for (const t of val) await bocka(t);
  await tills(async () => await valda() === 4, 'fyra bockar på tv:n'); kolla(/4 av 6/.test(await h.tvText()), 'bockarna syns direkt på tv:n'); await bild(tf, 'katval-3-telefon'); await bild(tv, 'katval-4-tv');
  await tf.evaluate(() => { document.querySelector('.domskroll').scrollTop = 300; }); await tf.evaluate(() => render()); kolla(await tf.evaluate(() => document.querySelector('.domskroll').scrollTop) === 300, 'listan står kvar när man bockar');
  await tryck('[data-act=katslump]'); await tills(async () => await valda() === 6, 'sex bockar'); const sex = await tf.evaluate(() => katNu().slice()); await h.ryms('sex valda');
  await bocka(lista.find(t => !sex.includes(t))); kolla(await tf.evaluate(() => katNu().length) === 6, 'det går inte att välja en sjunde');
  kolla(await tf.innerText('.katfot .cta') === 'Till omgång 2', 'nästa steg är omgång 2');
  await tryck('[data-act=katklar]'); await h.vy('plan');
  const e1 = await kat(0), e2 = await kat(1); assert.deepEqual(e1.slice().sort(), sex.slice().sort()); kolla(true, 'planen får de sex valda');
  kolla(e1[0] === fore[0][0] && await tf.evaluate(() => S.game.rounds[0][0].q.map(q => q[2]).join()) === ids, 'en vald som redan låg på planen behåller plats och frågor');
  kolla(!e2.includes(fore[1][0]) && new Set(e1.concat(e2)).size === 12 && fore[0].includes(e2[0]), 'omgång 2 får en bortvald i stället, och ingen kategori finns två gånger');
  kolla(await tf.evaluate(() => { const i = S.game.rounds.flat().flatMap(k => k.q.map(q => q[2])); return new Set(i).size === 60; }), 'sextio olika frågor');
  kolla(await tf.evaluate(() => S.spec[0] && Object.keys(S.spec[0]).length > 5), 'överraskningarna lottas om efter kategorierna'); await tf.evaluate(() => { S.spec = [{}, {}]; S.klipprutor = [[], []]; });
  await tryck('[data-act=undo]'); assert.deepEqual(await kat(0), fore[0]); kolla(true, 'Ångra ger de gamla tillbaka');
  await tf.evaluate(() => { S.spec = [{}, {}]; S.klipprutor = [[], []]; S.used[0] = ['2-0']; render(); }); const last = (await kat(0))[2];
  await tryck('[data-act=katval]'); await tills(async () => await valda() === 1, 'den började är vald'); kolla(await tf.locator('.kbock:disabled').innerText().then(t => t.includes(last)), 'en börjad kategori ligger kvar'); await bild(tf, 'katval-5-borjad');
  await tryck('[data-act=katslump]'); await tryck('[data-act=katklar]'); kolla((await kat(0))[2] === last, 'och är kvar på sin plats');
  await tryck('[data-act=katval]'); await tryck('[data-act=katavbryt]'); await h.vy('plan'); kolla(!await tf.locator('.overlay').count(), 'Avbryt ändrar inget');
  await tf.evaluate(() => { S.round = 1; S.used[0] = Array(30).fill('x'); render(); }); await tryck('[data-act=katval]'); const nu = await tf.evaluate(() => katvalLista().map(k => k.t)), r1 = await kat(0);
  kolla(!nu.some(t => r1.includes(t)), 'kategorier från förra omgången går inte att välja'); await tryck('[data-act=katavbryt]');
  await tf.evaluate(() => { S.used[1] = Array(30).fill('x'); render(); }); kolla(!await tf.locator('[data-act=katval]').count(), 'knappen är borta när sista omgången är slut');
  console.log('En flik per omgång');
  await tf.setViewportSize({ width:360, height:780 });
  await tf.evaluate(() => { S = fresh(['Markus', 'Ella', 'Olle'], 4); S.spec = [{}, {}, {}, {}]; S.dbl = Array.from({ length:4 }, () => ['5-1', '4-2']); S.screen = 'board'; S.scores = [0, 0, 0]; render(); }); await tryck('[data-act=katval]'); await h.vy('katval');
  const alla4 = [await kat(0), await kat(1), await kat(2), await kat(3)], fria = lista.filter(t => !alla4.flat().includes(t)), cta = () => tf.innerText('.katfot .cta'), flik = o => tryck(`[data-act=katflik][data-o="${o}"]`);
  kolla(await tf.locator('.katflik button').count() === 4 && await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.katflik button')].every(b => b.scrollWidth <= b.clientWidth)), 'fyra flikar får plats på 360 px'); await bild(tf, 'katval-7-flikar');
  const v0 = [fria[0], alla4[1][0], alla4[2][0], alla4[0][0], fria[1], fria[2]]; for (const t of v0) await bocka(t);
  kolla(await cta() === 'Till omgång 2', 'efter sex val leder knappen till nästa omgång'); await tryck('.katfot .cta'); await tills(async () => /omgång 2/.test(await h.tvText()), 'omgång 2 på tv:n');
  kolla(await tv.locator('.kval .tagen').count() === 6 && await tf.locator('.kbock.tagen:disabled').count() === 6, 'de som är valda till omgång 1 syns men går inte att välja igen'); await h.ryms('omgång 2 på tv:n');
  kolla(await cta() === 'Klar', 'det går att sluta efter omgång 1');
  const v1 = [alla4[0][1], alla4[1][1], alla4[3][0]]; for (const t of v1) await bocka(t); kolla(await cta() === 'Välj 3 till' && await tf.locator('.katfot .cta').isDisabled(), 'en halvfärdig omgång måste bli klar'); await bild(tf, 'katval-8-omg2'); await vanta(700); await bild(tv, 'katval-9-tv-omg2');
  await flik(2); await tryck('[data-act=katslump]'); kolla(/^Omgång 2: 3 kvar/.test(await cta()), 'och knappen leder tillbaka dit'); await tryck('.katfot .cta'); await tryck('[data-act=katslump]'); const v = await tf.evaluate(() => JSON.parse(JSON.stringify(KATVAL.val)));
  await tryck('[data-act=katklar]'); await h.vy('plan'); const nu4 = [await kat(0), await kat(1), await kat(2), await kat(3)];
  for (const o of [0, 1, 2]) assert.deepEqual(nu4[o].slice().sort(), v[o].slice().sort()); kolla(true, 'varje omgång får sina sex');
  kolla(new Set(nu4.flat()).size === 24 && nu4[3].filter(t => alla4[3].includes(t)).length >= 3, 'omgång 4 är slumpad, och ingen kategori finns två gånger');
  kolla(await tf.evaluate(() => new Set(S.game.rounds.flat().flatMap(k => k.q.map(q => q[2]))).size === 120), 'hundratjugo olika frågor');
  await tf.evaluate(() => { S.spec = [{}, {}, {}, {}]; render(); }); await tryck('[data-act=katval]'); await flik(1); kolla(await tf.evaluate(() => katNu().length) === 6, 'valen syns när listan öppnas igen'); await tryck('[data-act=katavbryt]');
  await tf.evaluate(() => { S.used[0] = Array.from({ length:30 }, (_, i) => (i % 6) + '-' + Math.floor(i / 6)); render(); }); await tryck('[data-act=katval]'); kolla(await tf.locator('.katflik button').count() === 3 && await tf.evaluate(r => !katvalLista().some(k => r.includes(k.t)), nu4[0]), 'mellan omgångarna går det att välja till dem som är kvar'); await tryck('[data-act=katavbryt]');
  /* Många egna kategorier med långa namn. */
  await tf.evaluate(() => { S.round = 0; S.used = S.dbl.map(() => []); D.egna = Array.from({ length:30 }, (_, i) => ({ id:'e-t' + i, kat:['Naturvetenskap och teknikhistoria', 'Internationella kändisar', 'Släkten Wennberg genom alla tider'][i % 3] + ' ' + (i % 10), niva:i % 5 + 1, q:'Fråga ' + i + '?', a:'Svar ' + i, fakta:'' })); D.egna = D.egna.concat(D.egna.flatMap((f, i) => [1, 2, 3, 4].map(n => Object.assign({}, f, { id:f.id + n, q:f.q + n, a:f.a + n })))); render(); });
  await tryck('[data-act=katval]'); await h.vy('katval'); await vanta(200); console.log('  kategorier:', await tv.locator('.kval div').count()); await h.ryms('många långa kategorier');
  kolla(await tv.evaluate(() => [...document.querySelectorAll('.kval div')].every(e => e.scrollHeight <= e.clientHeight + 2)), 'inga namn är avklippta'); await bild(tv, 'katval-6-manga');
  await h.klar();
});
