/* Barn med (2.43.0, Markus 2027-01-01): fler bildfrågor, bilder som är lagom för barn och kortare frågor.
     node tv/test/barnbild.js [mapp för skärmbilder] */
const { starta, kor, kolla } = require('./hjalp.js');
kor(async () => {
  const h = await starta({}), { tf, tryck } = h, e = (f, a) => tf.evaluate(f, a);
  await tryck('[data-act=variant][data-v=snabb]');
  const mat = barn => e(barn => {
    S.barn = S.names.map((n, i) => i === 1 ? barn : 0); S.variant = 'snabb';
    const langd = [], bilder = [], rutor = []; let krock = 0, sorter = 0, barnbild = 0, tagna = 0;
    for (let i = 0; i < 25; i++) {
      S.game = buildGame(2, medBarn()); S.round = 0; S.dbl = [pickDoubles(), pickDoubles()]; S.spec = S.dbl.map(lottaSpec); S.used = [[], []];
      S.game.rounds.forEach((R, o) => { R.forEach(k => k.q.forEach(x => langd.push(x[0].length))); const s = Object.entries(S.spec[o]), b = s.filter(x => x[1] === 'bild');
        bilder.push(b.length); rutor.push(R.filter(k => katBilder(k.t).length).length); if (s.some(x => S.dbl[o].includes(x[0]))) krock++; if (['sno', 'byt', 'sist'].every(t => s.some(x => x[1] === t))) sorter++;
        b.forEach(x => { const t = tagBild(medBarn(), R[+x[0][0]].t); if (t) { tagna++; if (BILDER.find(y => y[0] === t.fil)[3]) barnbild++; } }); });
    }
    const sn = l => l.reduce((a, b) => a + b, 0) / l.length; langd.sort((a, b) => a - b);
    return { langd:sn(langd), max:langd[langd.length * .9 | 0], bilder:sn(bilder), flest:Math.max(...bilder), krock, sorter, barnbild:barnbild / tagna };
  }, barn);
  const utan = await mat(0), med = await mat(6); console.log('  utan barn', JSON.stringify(utan)); console.log('  med barn ', JSON.stringify(med));
  kolla(utan.flest === 3, 'utan barn är det tre bildfrågor per omgång som förut');
  kolla(med.bilder > 4.5 && med.flest === 5, 'med barn är det fem');
  kolla(!med.krock && med.sorter === 50, 'aldrig på en dubbelruta, och överraskningarna är kvar');
  kolla(med.barnbild > .8, 'de flesta bilderna är lagom för barn');
  kolla(med.langd < utan.langd - 5 && med.max <= 60, 'frågorna på spelplanen är kortare');

  const b = await e(() => { S.game = buildGame(2, true); const ut = []; for (const k of kategorier()) for (const i of [0, 1]) { S.barnAnv = []; S.barn = S.names.map((n, j) => j ? 0 : i ? 9 : 5); for (let n = 0; n < 6; n++) { const f = valjBarn(null, k.t, 0); ut.push(f.q.length); } } ut.sort((a, b) => a - b); const alla = barnPool().map(f => f.q.length).sort((a, b) => a - b); return { max:ut[ut.length - 1], p90:ut[ut.length * .9 | 0], alla90:alla[alla.length * .9 | 0] }; });
  console.log('  barnfrågor', JSON.stringify(b)); kolla(b.p90 <= 50 && b.max < 70, 'barnfrågorna är också korta');
  const foto = await e(() => { let n = 0; for (let i = 0; i < 200; i++) if (FRAGEFOTO.has(valjBarn(null, 'Fotboll', 0).id)) n++; return n / 200; }); kolla(foto > .5, `oftare med foto (fotboll ${Math.round(foto * 100)} %)`);

  /* Åldern sätts på startsidan, efter att spelplanen har lottats. Start gör om den. */
  await e(() => { S.barn = S.names.map(() => 0); S.game = buildGame(2); S.spec = null; S.used = [[], []]; render(); });
  await tf.selectOption('#alder1', '6'); await tryck('[data-act=visaregler]'); kolla(/fem rutor i varje omgång/.test(await tf.innerText('.rules')), 'reglerna säger fem'); await tryck('[data-act=visaregler]');
  await tryck('[data-act=start]'); await h.vy('plan');
  const l = await e(() => S.game.rounds.flat().flatMap(k => k.q.map(x => x[0].length)).sort((a, b) => a - b)); kolla(l[l.length * .9 | 0] <= 60, 'frågorna är korta i spelet som startar');
  await h.klar();
});
