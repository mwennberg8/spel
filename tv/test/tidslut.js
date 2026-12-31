/* Snabbast på knappen: när svarstiden är ute går turen till nästa som har tryckt.
     node tv/test/tidslut.js */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta({}), { tf } = h;
  await h.tryck('[data-act=variant][data-v=snabb]');
  for (const p of ['5', '4', '3']) { const l = tf.locator(`[data-act=pbort][data-p="${p}"]`); if (await l.count()) await l.click(); }
  await tf.fill('#p0', 'Markus'); await tf.fill('#p1', 'Anna'); await tf.fill('#p2', 'Lisa');
  await h.utanFoton(); await h.tryck('[data-act=start]'); await h.vy('plan');
  await tf.evaluate(() => { S.spec = [{}, {}, {}]; S.dbl = [[], [], []]; S.turn = 2; render(); });
  await tf.evaluate(() => { window.act = e => { const b = document.createElement('button'); Object.assign(b.dataset, e.dataset); document.body.append(b); b.click(); b.remove(); }; });
  const tryck = i => tf.evaluate(i => act({ dataset:{ act:'knapp', s:String(i), tv:'1' } }), i);
  const lage = () => tf.evaluate(() => { const o = S.open; return { snabb:o && o.snabb, ko:o && o.ko || [], sparr:o && o.sparr || [], kvar:Math.round(T.left), gar:T.run, s:S.scores.slice(), rf:JSON.stringify(S.rf) }; });
  const slut = () => tf.evaluate(() => { T.left = .05; });
  await h.tryck('#cell-0-1'); await h.vy('fraga');
  const fore = await lage();
  await tryck(1); await tryck(0); await tryck(2);
  let l = await lage(); kolla(l.snabb === 1 && l.ko.join() === '0,2', 'Anna var först, Markus och Lisa står i kö');
  await slut(); await tills(async () => (await lage()).snabb === 0, 'turen går vidare'); await vanta(150);
  l = await lage(); kolla(l.sparr.join() === '1' && l.ko.join() === '2' && l.kvar >= 9 && l.gar, 'när tiden är ute är det Markus tur, med ny svarstid');
  const avd = await tf.evaluate(() => avdrag(S.open)); kolla(avd > 0 && l.s.join() === `0,${-avd},0` && JSON.parse(l.rf)[1][1] === 1, 'den som inte hann får minuspoäng, som för ett fel svar');
  await tills(async () => h.lage.fraga && h.lage.fraga.svarar === 'Markus', 'tv:n'); kolla(true, 'tv:n visar att det är Markus tur');
  await tf.evaluate(() => act({ dataset:{ act:'undo' } })); await vanta(100); l = await lage(); kolla(l.snabb === 1 && l.ko.join() === '0,2' && l.s.join() === '0,0,0', 'Ångra ger tillbaka turen och poängen');
  await tf.evaluate(() => { T.left = .05; T.run || timerStart(10, .05); }); await vanta(300); await tf.evaluate(() => act({ dataset:{ act:'egensvar' } })); await vanta(1500);
  kolla((await lage()).snabb === 1, 'den som hann trycka Visa svaret får svara klart');
  await tf.evaluate(() => { delete S.open.egen; commit(); timerStart(10, .05); }); await tills(async () => (await lage()).snabb === 0, 'Markus');
  await vanta(150); await slut(); await tills(async () => (await lage()).snabb === 2, 'Lisa'); await vanta(150);
  l = await lage(); kolla(l.sparr.join() === '1,0' && !l.ko.length, 'sedan är det Lisas tur');
  await slut(); await tills(() => tf.evaluate(() => !S.open), 'frågan stängs'); kolla((await lage()).s.join() === [-avd, -avd, -avd].join(), 'hinner ingen stängs frågan, och alla tre har fått minus en gång');
  await h.vy('plan'); await tf.evaluate(() => { TVRES = null; render(); }); await h.tryck('#cell-1-1'); await h.vy('fraga'); await tryck(0); await slut();
  await tills(async () => { const x = await lage(); return x.snabb == null && x.sparr.join() === '0'; }, 'knapparna öppnas'); await vanta(150);
  l = await lage(); kolla(l.gar && l.kvar > 5, 'är kön tom kan de andra trycka igen');
  await h.klar();
});
