/* Skärmen som visas på tv:n när en ny omgång börjar (2.35.0).
     node tv/test/omgang.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta(), { tv, tf, tryck, vy, ryms, bild, tvText } = h;
  /* Speltillstånd med åtta spelare med långa namn och de längsta kategorinamnen. */
  const nytt = (antal, namn, variant) => tf.evaluate(([antal, namn, variant]) => {
    S = fresh(namn, antal, namn.map(() => 0)); S.variant = variant; S.screen = 'board'; KNAPPQR = false; KNAPPKOD = 'KN4P'; forstaTur(); TVRES = NATRES = null; VIEW = null; render();
  }, [antal, namn, variant]);
  const fyll = () => tf.evaluate(() => { S.used[S.round] = Array.from({ length:30 }, (_, i) => (i % 6) + '-' + Math.floor(i / 6)); S.scores = S.names.map((n, i) => 100 * i); render(); });
  const syns = () => tv.locator('.nyomg').count();
  const N3 = ['Anna', 'Bo', 'Cilla'];

  console.log('Nästa omgång');
  await nytt(3, N3, 'tur'); await vy('plan'); kolla(!await syns(), 'första omgången börjar direkt på spelplanen');
  await fyll(); await tryck('main [data-act=next]'); await tills(syns, 'omgångsskärmen');
  const t = (await tvText()).replace(/\s+/g, ' '), vem = await tf.evaluate(() => S.names[ans()]);
  kolla(/Omgång 2 ?av 3/.test(t) && t.includes('Nu börjar en ny omgång') && t.includes('200–1000'), 'tv:n visar omgången och vad rutorna är värda');
  kolla(await tf.evaluate(() => curRound().cats.map(c => c.t)).then(k => k.every(x => t.includes(x))) && t.includes(vem + ' börjar'), 'och kategorierna och vem som börjar');
  kolla(h.lage.ljud && h.lage.ljud.namn === 'omgang' && (await tf.innerText('main')).includes('en ny omgång börjar'), 'med ett eget ljud, och telefonen säger vad som visas');
  await ryms('ny omgång'); await bild(tv, 'omgang-1', 1500); await bild(tf, 'omgang-1-telefon');
  await tills(async () => !await syns() && (await tv.locator('.plan').count()), 'spelplanen', 12000); kolla(true, 'spelplanen kommer fram av sig själv');

  console.log('Sista omgången');
  await fyll(); await tryck('main [data-act=next]'); await tills(syns, 'omgångsskärmen'); kolla(/sista omgången/.test(await tvText()), 'den sista omgången sägs');
  await tryck('[data-act=tvplan]'); await tills(async () => !await syns(), 'spelplanen'); kolla(true, 'telefonen kan gå vidare direkt');
  await fyll(); await tryck('main [data-act=next]'); await vy('slut'); kolla(!await syns(), 'efter sista omgången kommer vinnaren');

  console.log('Fjärrkontroll, ångra och ruta');
  await nytt(2, N3, 'tur'); await fyll(); await tills(() => h.lage.plan && h.lage.plan.klar, 'klar'); await h.knapp('ok', 'ok'); await tills(syns, 'omgångsskärmen med fjärren');
  await h.knapp('ok'); await tills(async () => !await syns(), 'spelplanen'); kolla(await tf.evaluate(() => S.round === 1 && !S.open && !TVRES), 'OK på fjärrkontrollen byter omgång och går sedan till spelplanen');
  await nytt(2, N3, 'tur'); await fyll(); await tryck('main [data-act=next]'); await tills(syns, 'skärmen'); await tf.evaluate(() => { undo(); }); await tf.evaluate(() => { TVRES = null; render(); }); await tills(async () => !await syns(), 'ångrat'); kolla(await tf.evaluate(() => S.round === 0), 'ångra går tillbaka till förra omgången');
  await tryck('main [data-act=next]'); await tills(syns, 'skärmen'); await tryck('#cell-0-0'); await tills(() => h.lage.vy !== 'plan', 'frågan'); kolla(!await syns(), 'väljer någon en ruta kommer frågan direkt');

  console.log('Åtta spelare och långa namn');
  await nytt(4, ['Alexandra-Marie', 'Bartholomeus', 'Christoffer', 'Diana', 'Emanuel', 'Fredrika', 'Gustaf', 'Henrietta'], 'snabb');
  await tf.evaluate(() => { const k = kategorier().map(k => k.t).sort((a, b) => b.length - a.length); S.game.rounds[1].forEach((c, i) => { c.t = k[i]; }); });
  await fyll(); await tryck('main [data-act=next]'); await tills(syns, 'skärmen'); await ryms('långa namn'); await bild(tv, 'omgang-2', 1500);

  console.log('Utan tv');
  await tf.evaluate(() => { TVK.pa = false; TVS = 'av'; }); await fyll(); await tryck('main [data-act=next]'); kolla(await tf.evaluate(() => /Omgång 3 av 4/.test(document.body.innerText) && !TVRES), 'telefonen säger vilken omgång som börjar');
  await h.klar();
});
