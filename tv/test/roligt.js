/* Figurer, drama om poängen, överraskningsrutor och bildfrågor, och att de går att stänga av.
     node tv/test/roligt.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta, assert } = require('./hjalp');
kor(async () => {
  const h = await starta(), { tf, tv, tryck, bild, vy, knapp, ryms } = h;

  console.log('Figurer');
  kolla(await tf.locator('.figur').count() === 0 && await tv.locator('.figur').count() === 0, 'figurerna är av från början');
  await tf.evaluate(() => { lsSet('fk-regler', { figurer:true }); render(); });
  await tryck('[data-act=pbort][data-p="5"]'); await tryck('[data-act=pbort][data-p="4"]');
  for (const [i, n] of ['Markus', 'Anna', 'Lisa', 'Olle'].entries()) await tf.fill('#p' + i, n);
  await tryck('[data-act=figur][data-p="1"]'); await tryck('[data-act=figtyp][data-f="7"]'); await tryck('[data-act=figfarg][data-c="5"]');
  assert.deepEqual(await tf.evaluate(() => S.fig[1]), { f:7, c:5 }); await bild(tf, 'rolig-1-figur'); await bild(tv, 'rolig-1-start'); await ryms('start');
  await tryck('[data-act=ordna]'); await tryck('[data-act=pned][data-p="1"]'); assert.deepEqual(await tf.evaluate(() => [S.names[2], S.fig[2]]), ['Anna', { f:7, c:5 }]); kolla(true, 'figuren följer med när ordningen ändras'); await tryck('[data-act=pupp][data-p="2"]'); await tryck('[data-act=ordna]'); 
  await tryck('[data-act=start]'); await vy('plan'); kolla(h.lage.spelare[1].fig.f === 7, 'tv:n får figuren');
  await tf.evaluate(() => { S.fig = undefined; }); kolla(await tf.evaluate(() => figurFor(1).f) === 7, 'telefonen minns figuren till nästa spel');

  console.log('Lottningen');
  const sp = await tf.evaluate(() => { const ut = []; for (let i = 0; i < 300; i++) { const d = pickDoubles(), s = lottaSpec(d); ut.push([Object.keys(s).length, d.some(k => k in s), Object.values(s).filter(x => x === 'bild').length]); } return ut; });
  kolla(sp.every(([n, krock, b]) => n === 6 && !krock && b === 3), 'tre överraskningar och tre bilder, aldrig i en dubbelruta');
  const nollstall = async (spec, scores, turn = 3) => { const n = await tf.evaluate(([spec, scores, turn]) => { S.open = null; TVRES = null; S.used = [[], []]; S.dbl = [['5-4'], ['5-4']]; S.spec = [spec, {}]; S.scores = scores; S.rad = [0, 0, 0, 0]; S.turn = turn; S.jokerAnv = [false, false, false, false]; S.t++; render(); return tvNyckel(); }, [spec, scores, turn]); await tills(() => h.lage.nyckel === n && h.lage.vy === 'plan', 'spelplanen'); };

  console.log('Överraskningar');
  await nollstall({ '0-0':'sno', '1-0':'byt', '2-0':'sist' }, [100, 500, 0, -100]);
  await tryck('#cell-0-0'); await vy('over'); await ryms('sno'); await bild(tv, 'rolig-2-sno'); await bild(tf, 'rolig-2-telefon');
  kolla(await tf.locator('[data-act=over]').count() === 1, 'det går bara att sno av den som har poäng'); await tryck('[data-act=over]'); await tills(() => h.lage.over.text, 'valet');
  assert.deepEqual(await tf.evaluate(() => S.scores), [300, 300, 0, -100]); kolla(h.lage.over.rop[0] === 'Markus och Anna delar ledningen!', 'sno 200, och delad ledning ropas ut'); await bild(tv, 'rolig-3-snodd', 1500); await ryms('snodd');
  await tryck('#modal [data-act=undo]'); assert.deepEqual(await tf.evaluate(() => S.scores), [100, 500, 0, -100]); kolla(true, 'ångra tar tillbaka'); await tryck('[data-act=over]');
  await tryck('[data-act=dblgo]'); await vy('fraga'); kolla(h.lage.timer.run && h.lage.fraga.svarar === 'Markus', 'sedan kommer frågan som vanligt');
  await nollstall({ '1-0':'byt', '2-0':'sist', '3-0':'sno' }, [100, 500, 0, -100]);
  await tryck('#cell-1-0'); await vy('over'); await ryms('byt'); await knapp('hoger', 'hoger'); await bild(tv, 'rolig-4-byt'); await knapp('vanster', 'ok'); await tills(() => h.lage.over.text, 'bytet');
  assert.deepEqual(await tf.evaluate(() => S.scores), [500, 100, 0, -100]); kolla(h.lage.over.rop[0] === 'Markus tar ledningen!', 'byte med fjärrkontrollen');
  await knapp('ok'); await vy('fraga'); kolla(true, 'OK visar frågan');
  await nollstall({ '2-0':'sist' }, [100, 500, 0, 0]); await tryck('#cell-2-0'); await tryck('[data-act=over]'); assert.deepEqual(await tf.evaluate(() => S.scores), [100, 500, 200, 200]); kolla(true, 'alla som ligger sist får bonus');
  await nollstall({ '3-0':'sno' }, [0, 0, 0, 0]); await tryck('#cell-3-0'); await vy('over'); kolla(h.lage.over.typ === 'present', 'utan någon att sno av blir det en present');

  console.log('Bildfråga');
  await h.utanFoton();
  await nollstall({ '0-0':'bild' }, [0, 0, 0, 0]); kolla(!h.lage.forladda.length, 'inga bilder när man turas om'); await tryck('#cell-0-0'); await vy('fraga'); kolla(!h.lage.fraga.bild, 'då är rutan en vanlig fråga');
  /* Alla kategorier har inte bilder, så de tre första byts till sådana som har det. Inte Pokémon och flaggor: de
     första hämtas från en annan adress och går inte att läsa av, och skärpan i platta färger säger inget. */
  await tf.evaluate(() => { S.variant = 'snabb'; const med = k => !katBilder(k).some(b => /^(pk|fl)-/.test(b[0])) && !!nastaBild(false, k); for (const c of [0, 1, 2]) if (!med(curRound().cats[c].t)) bytKategori(c, kategorier().map(k => k.t).find(k => med(k) && !S.game.rounds.flat().some(x => x.t === k))); });
  await nollstall({ '0-1':'bild', '1-1':'bild', '2-1':'bild' }, [0, 0, 0, 0]);
  const forst = h.lage.forladda; kolla(forst.length >= 1, 'tv:n laddar bilden i förväg');
  await tryck('#cell-0-1'); await vy('fraga'); kolla(forst.includes(h.lage.fraga.bild.fil) && !('a' in h.lage.fraga), 'bilden kommer utan svar');
  const skarpa = (sida, s = '#bildc') => sida.evaluate(s => { const c = document.querySelector(s), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, w = c.width; let k = 0, n = 0; const f = Math.max(1, Math.round(w / 480)); for (let y = 0; y < c.height - f; y += 4 * f) for (let x = 0; x < w - f; x += 4 * f) { const i = (y * w + x) * 4, j = i + 4 * f; k += Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]); n++; } return [k / n, Math.max(w, c.height)]; }, s);
  await vanta(300); const [s0] = await skarpa(tv); await bild(tv, 'rolig-5-bild'); await bild(tf, 'rolig-5-telefon'); await ryms('bildfrågan');
  await tf.evaluate(() => { T.left = 15; tvSkicka(); }); await vanta(300); const [s1] = await skarpa(tv); await bild(tv, 'rolig-6-halvvags');
  await tf.evaluate(() => { T.left = 5.2; tvSkicka(); }); await vanta(600); const [s2, storst] = await skarpa(tv); kolla(s0 < s1 && s1 < s2 && storst >= 500, `bilden blir skarpare (${s0.toFixed(1)}, ${s1.toFixed(1)}, ${s2.toFixed(1)})`);
  kolla(await tv.innerText('.bildp') === '200', 'poängen sjunker till rutans värde'); await tf.evaluate(() => { T.left = 17.5; tvSkicka(); });
  await vanta(120); await tryck('[data-act=knapp][data-s="0"]'); await tills(() => h.lage.fraga.bild.poang, 'trycket'); const p = h.lage.fraga.bild.poang; kolla(p >= 290 && p <= 300, 'den som trycker låser poängen på ' + p);
  const [s3] = await skarpa(tv); await vanta(900); const [s4] = await skarpa(tv); kolla(Math.abs(s3 - s4) < .01 && s3 < s2, 'bilden står still'); await bild(tv, 'rolig-7-stannad'); await bild(tf, 'rolig-7-telefon');
  await h.visaSvar(); const sv = await tf.evaluate(() => S.open.bild.a); kolla((await tf.innerText('#modal')).includes(sv) && (await tf.innerText('.foto')).includes(await tf.evaluate(() => S.open.bild.lic || 'CC BY 2.0')), 'svaret och fotografen visas på telefonen'); await bild(tf, 'rolig-7b-telefon');
  await tryck('[data-act=dres][data-v="1"]'); await tills(() => h.lage.res, 'resultatet'); assert.equal(await tf.evaluate(() => S.scores[0]), p); await ryms('bildsvaret');
  await vanta(150); const [s5, w5] = await skarpa(tv); kolla(s5 > s1 && w5 >= 500 && /(Foto|Bild):/.test(await h.tvText()), `svaret visas med skarp bild och fotograf (${s5.toFixed(1)} mot ${s1.toFixed(1)}, ${w5} px)`); await bild(tv, 'rolig-8-svar', 1600);
  kolla(await tf.evaluate(f => settBild().has(f), h.lage.res.bild.fil), 'bilden kommer inte igen');
  await tryck('#cell-1-1'); await vy('fraga'); await tf.evaluate(() => { Bild.hamta(bildUrl('finnsinte.webp')); S.open.bild.fil = 'finnsinte.webp'; }); await tills(() => tf.evaluate(() => Bild.trasig(bildUrl('finnsinte.webp'))), 'trasig bild'); await tryck('[data-act=nyfraga]'); await tills(() => !h.lage.fraga.bild, 'vanlig fråga'); kolla(true, 'går bilden inte att ladda kommer en vanlig fråga');
  kolla(await tf.evaluate(() => { lsSet('fk-bilder', BILDER.map(b => b[0])); NASTA = {}; return Object.keys(BILDKAT).every(k => { NASTA = {}; const b = nastaBild(false, k); return !b || !settBild().has(b[0]); }) && !!tagBild(false, 'Blandat').fil; }), 'när alla bilder är sedda börjar de äldsta om'); await tf.evaluate(() => { S.variant = 'tur'; });

  console.log('Drama');
  await nollstall({}, [100, 300, 0, 0]);
  await tf.evaluate(() => { S.rad = [2, 0, 0, 0]; }); await tryck('#cell-0-3'); await vy('fraga'); await h.visaSvar(); await tryck('[data-act=dres][data-v="1"]'); await tills(() => h.lage.res, 'svar');
  assert.deepEqual(h.lage.res.rop, ['Markus tar ledningen!', 'Tre rätt i rad!']); await vanta(200); const tal = +(await tv.innerText('.tal[data-i="0"]')); kolla(tal > 100 && tal < 500, 'poängen räknas upp (just nu ' + tal + ')'); await tills(async () => await tv.innerText('.tal[data-i="0"]') === '500', 'slutet på räkningen'); await ryms('utrop'); await bild(tv, 'rolig-10-utrop');
  await tf.evaluate(() => { S.used[0] = Array.from({ length:30 }, (_, i) => (i % 6) + '-' + Math.floor(i / 6)); TVRES = null; S.scores = [500, 900, 200, 900]; render(); }); await tills(async () => (await h.tvText()).includes('Så här ligger ni till'), 'ställningen'); await vanta(900); await ryms('ställningen'); await bild(tv, 'rolig-11-stallning');
  await tf.evaluate(() => { S.round = 1; S.used[1] = S.used[0]; render(); }); await tryck('main [data-act=next]'); await vy('slut'); await vanta(900); await ryms('pallen med delad seger'); await tf.evaluate(() => { S.scores = [500, 1900, 200, 900]; render(); }); await bild(tv, 'rolig-12-pall', 1000); await bild(tf, 'rolig-12-telefon'); await ryms('pallen');

  console.log('Avstängt');
  await tryck('[data-act=view][data-v=installningar]'); for (const k of ['typer', 'ljud']) await tryck('#ins-' + k); await bild(tf, 'rolig-13-installningar'); kolla(await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'inställningarna ryms på 360 px');
  for (const k of ['figurer', 'drama', 'over', 'bild']) await tryck(`[data-act=regel][data-k=${k}]`);
  await tryck('[data-act=view][data-v=""]'); await tills(async () => await tv.locator('.figur').count() === 0, 'att figurerna försvinner'); kolla(await tv.locator('.segrare > svg').count() === 1 && await tf.locator('.figur').count() === 0, 'utan figurer visas pokalen');
  await tryck('[data-act=again]'); await vy('plan'); await nollstall({ '0-0':'sno', '1-0':'bild' }, [100, 500, 0, 0]);
  await tryck('#cell-0-0'); await vy('fraga'); kolla(!h.lage.fraga.bild, 'överraskningen är en vanlig fråga'); await h.visaSvar(); await tryck('[data-act=dres][data-v="1"]'); await tills(() => h.lage.res, 'svar'); kolla(!h.lage.res.rop.length && !h.lage.drama, 'inga utrop');
  await tf.evaluate(() => { S.turn = 3; render(); }); await tryck('#cell-1-0'); await vy('fraga'); kolla(!h.lage.fraga.bild, 'bildrutan är en vanlig fråga');
  await h.klar();
});
