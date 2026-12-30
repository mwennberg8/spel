/* Loggor (2.35.0): hela, bitar och utan namn, och loggan ihop med svaret på vanliga frågor.
     node tv/test/loggor.js [mapp för skärmbilder] */
const fs = require('fs'), path = require('path');
const { starta, kor, kolla, tills } = require('./hjalp');
kor(async () => {
  const h = await starta(), { tf, tv, tryck, bild, vy, ryms } = h, e = (f, a) => tf.evaluate(f, a);

  console.log('Innehållet');
  const r = await e(() => ({ l:LOGGOR, s:LOGGSVAR, kat:[...new Set(INBYGGDA.map(f => f.kat))], kvar:Object.fromEntries(['Bilar', 'Loggor & varumärken'].map(k => [k, pool().filter(f => f.kat === k).length])) }));
  console.log('  ', r.l.length, 'loggor i frågor,', r.l.filter(l => l[7] === 'del').length, 'bitar,', r.l.filter(l => l[7] === 'sudd').length, 'utan namn', JSON.stringify(r.kvar));
  const finns = n => fs.existsSync(path.join(__dirname, '../bild/lo-' + n + '.webp'));
  kolla(new Set(r.l.map(l => l[0])).size === r.l.length && r.l.every(l => finns(l[0]) && (!l[7] || finns(l[0] + '-' + l[7]))) && r.s.every(s => finns(s[0])), 'varje logga har sina bilder');
  kolla(r.l.every(l => r.kat.includes(l[1]) && l[2] && l[3].endsWith('?') && l[4] >= 1 && l[4] <= 5 && l[5] >= 0 && l[5] <= 5 && l[6]), 'alla är kompletta');
  kolla(fs.readdirSync(path.join(__dirname, '../bild')).filter(f => f.startsWith('lo-')).every(f => r.l.concat(r.s).some(l => f === `lo-${l[0]}.webp` || f === `lo-${l[0]}-${l[7]}.webp`)), 'inga bilder ligger kvar oanvända');

  await tryck('[data-act=pbort][data-p="5"]'); await tryck('[data-act=pbort][data-p="4"]');
  for (const [i, n] of ['Markus', 'Anna', 'Lisa', 'Olle'].entries()) await tf.fill('#p' + i, n);
  await tryck('[data-act=start]'); await vy('plan');
  const lagg = (kat, q, extra = {}) => e(([kat, q, extra]) => { S.open = null; TVRES = null; S.used = S.used.map(() => []); S.dbl = S.dbl.map(() => ['5-4']); S.spec = S.dbl.map(() => ({})); S.klipprutor = S.dbl.map(() => []); S.scores = [0, 0, 0, 0]; S.barn = [0, 0, 0, 0]; S.turn = 3; Object.assign(S, extra);
    const k = curRound().cats[0], f = INBYGGDA.find(x => q.startsWith('logga ') ? x.id === 'b-' + hash(q) : x.q.includes(q)); k.t = kat; k.q[0] = [f.q, f.a, f.id]; render(); }, [kat, q, extra]);
  const ritad = s => s.evaluate(() => { const c = document.querySelector('#bildc'); if (!c || c.width < 300) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length - 8; i += 400) k += Math.abs(d[i] - d[i + 4]); return k > 0; });
  const fil = () => h.lage.fraga && h.lage.fraga.bild && h.lage.fraga.bild.fil;

  console.log('En hel logga, en bit och en utan namn');
  for (const [nyckel, kat, variant] of [['toyota', 'Bilar', ''], ['starbucks', 'Loggor & varumärken', 'del'], ['bmw', 'Bilar', 'sudd']]) {
    await lagg(kat, 'logga ' + nyckel); await tryck('#cell-0-0'); await vy('fraga');
    kolla(fil() === `lo-${nyckel}${variant && '-' + variant}.webp` && h.lage.fraga.bild.skarp && !h.lage.fraga.a, nyckel + ': loggan syns i frågan'); await tills(() => ritad(tf), 'telefonen'); await tills(() => ritad(tv), 'tv:n');
    await bild(tv, 'logga-' + nyckel + '-1-tv', 900); await bild(tf, 'logga-' + nyckel + '-1-telefon'); await ryms(nyckel);
    await h.visaSvar(); kolla(await e(() => fotoI(S.open).fil) === `lo-${nyckel}.webp`, 'telefonen visar hela loggan med svaret'); kolla(!variant || h.lage.fraga.a || fil() === `lo-${nyckel}-${variant}.webp`, 'tv:n avslöjar den inte i förväg');
    await tryck('[data-act=dres][data-v="1"]'); await tills(() => h.lage.res, 'resultatet'); kolla(h.lage.res.bild.fil === `lo-${nyckel}.webp`, 'tv:n visar hela loggan i resultatet'); await tills(() => ritad(tv), 'loggan med svaret'); kolla(/Bild: Simple Icons, CC0/.test(await h.tvText()), 'källan syns'); await bild(tv, 'logga-' + nyckel + '-2-svar', 900); await ryms(nyckel + ' med svaret');
  }

  console.log('Vanliga frågor får loggan med svaret');
  for (const [q, kat, f] of [['gör Mustang', 'Bilar', 'ford'], ['sloganen "Just do it"', 'Loggor & varumärken', 'nike']]) {
    await lagg(kat, q); await tryck('#cell-0-0'); await vy('fraga'); kolla(!fil() && !await tf.locator('#bildc').count(), f + ': ingen bild före svaret');
    await h.visaSvar(); await tills(() => ritad(tf), 'loggan på telefonen'); kolla(!fil() || h.lage.fraga.a, 'tv:n visar den inte förrän svaret är framme'); await bild(tf, 'logga-svar-' + f); await ryms(f);
    await tryck('[data-act=dres][data-v="0"]'); if (await tf.locator('[data-act=stold]').count()) await tf.locator('[data-act=stold][data-v=""], [data-act=ingen]').first().click().catch(() => {});
    await e(() => { S.open = null; render(); });
  }
  await lagg('Djur', 'gör Mustang'); await tryck('#cell-0-0'); await vy('fraga'); await h.visaSvar(); kolla(!await tf.locator('#bildc').count(), 'i andra kategorier kommer ingen logga');
  await e(() => { S.open = null; render(); });

  console.log('Snabbast på knappen');
  await lagg('Bilar', 'logga volvo', { variant:'snabb' }); await tryck('#cell-0-0'); await vy('fraga'); await tills(() => ritad(tv), 'loggan'); await ryms('utan namn i snabbast');
  const nat = await e(() => { TVK.pa = false; NATRES = null; render(); return natLageData(); }); kolla(nat.fraga.bild.fil === 'lo-volvo-sudd.webp' && !/"Volvo/.test(JSON.stringify(nat)), 'spelarnas telefoner får loggan utan svaret');
  await h.klar();
});
