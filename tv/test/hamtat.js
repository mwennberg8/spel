/* De hämtade frågorna (hamtat.js, 2.47.0): formatet, filerna, licenserna och att inget krockar med det som redan fanns.
     node tv/test/hamtat.js [mapp för skärmbilder] */
const fs = require('fs'), path = require('path'), H = require('../../hamtat.js');
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js'), ROT = path.join(__dirname, '../..');
const KAT = 'Länder & huvudstäder', fil = f => fs.existsSync(path.join(ROT, 'tv/bild', f)), niva = n => Number.isInteger(n) && n >= 1 && n <= 5;
kor(async () => {
  const L = H.nya[KAT];
  kolla(L.every(r => r.length === 4 && niva(r[0]) && /\?$/.test(r[1]) && r[2] && r[3]) && [1, 2, 3, 4, 5].every(n => L.filter(r => r[0] === n).length >= 8), `${L.length} frågor om länder, minst åtta per nivå`);
  kolla(H.barn.every(r => r.length === 4 && r[3] >= 1 && r[3] <= 5) && [3, 4, 5].every(g => H.barn.filter(r => r[3] === g).length >= 3), `${H.barn.length} barnfrågor om länder`);
  kolla(H.narmast.every(r => niva(r[1]) && Number.isInteger(r[3]) && r[3] > 0 && r[3] <= 9999999 && r[4] && r[5]), `${H.narmast.length} tal`);
  kolla(H.vilketar.every(r => niva(r[1]) && r[3] >= 1000 && r[3] <= new Date().getFullYear() && r[4] && !/\d{4}/.test(r[4])), `${H.vilketar.length} årtal, inget årtal i faktaraden`);
  kolla(H.kartnal.every(r => niva(r[1]) && Math.abs(r[4]) <= 90 && Math.abs(r[5]) <= 180 && r[6]), `${H.kartnal.length} kartnålar`);
  kolla(H.flaggor.every(r => niva(r[2]) && r[4] && fil(`fl-${r[0]}.webp`)), `${H.flaggor.length} flaggor har bild`);
  kolla(H.bilder.every(r => r.length === 10 && niva(r[4]) && r[7] && /^(CC|Public domain|PDM|No restrictions|Attribution)/i.test(r[8]) && /^https:\/\/commons\.wikimedia\.org\//.test(r[9]) && fil(`pl-${r[0]}.webp`)), `${H.bilder.length} bilder har fil, fotograf och fri licens`);
  const h = await starta({}), { tf, tv, tryck } = h, e = (f, a) => tf.evaluate(f, a);
  const r = await e(() => { const dub = l => l.filter((x, i) => l.indexOf(x) !== i); return { q:dub(NARMAST.concat(VILKETAR, KARTNAL).map(x => norm(x[2]))), nyckel:dub(PLATSER.map(p => p[0]).concat(FLAGGOR.map(f => 'f' + f[0]))), land:dub(FLAGGOR.map(f => f[1])), plats:dub(KARTNAL.map(k => k[3])) }; });
  kolla(!Object.values(r).some(x => x.length), 'inget finns två gånger ' + JSON.stringify(r));
  await tryck('[data-act=variant][data-v=snabb]'); await tryck('[data-act=start]'); await h.vy('plan');
  const oppna = async (kat, rad) => {
    await e(() => { S.spec = [{}, {}, {}]; S.dbl = [[], [], []]; S.klipprutor = [[], [], []]; S.barn = S.names.map(() => 0); S.open = null; TVRES = null; render(); });
    const c = await e(([kat, rad]) => { if (!curRound().cats.some(k => k.t === kat)) bytKategori(0, kat); const c = curRound().cats.findIndex(k => k.t === kat); const q = curRound().cats[c].q.findIndex((x, r) => !isUsed(c, r)); curRound().cats[c].q[q] = rad; render(); return [c, q]; }, [kat, rad]);
    await tryck(`#cell-${c[0]}-${c[1]}`); await h.vy('fraga'); return c;
  };
  const stang = async () => { await e(() => { S.open.snabb = 0; S.open.sfran = Date.now(); commit(); }); await h.visaSvar(); };
  await oppna(KAT, [L[0][1], L[0][2], 'b-' + await e(q => hash(q), L[0][1])]); await h.ryms('landsfrågan'); await h.bild(tv, 'hamtat-1-land');
  await stang(); kolla((await tf.innerText('#modal')).includes(L[0][3].slice(0, 20)), 'faktan visas med svaret'); await h.bild(tf, 'hamtat-1-svar'); await tryck('[data-act=dres][data-v="1"]'); await vanta(300);
  for (const b of H.bilder.filter((x, i) => i === 0 || x[0] === 'kyssen' || x[0] === 'potala')) {
    await oppna(b[1], [b[2], b[3], 'b-' + await e(n => hash('plats ' + n), b[0])]); kolla(h.lage.fraga.bild && h.lage.fraga.bild.fil === `pl-${b[0]}.webp`, 'bilden ' + b[0] + ' visas'); await tills(() => tv.evaluate(() => { const k = document.querySelector('canvas'); return k && k.width > 50; }), 'bilden på tv:n'); await h.ryms('bilden');
    await h.bild(tv, 'hamtat-2-' + b[0]); await stang(); kolla((await tf.innerText('#modal')).includes(b[7].slice(0, 12)), 'fotografen står med svaret'); await h.bild(tf, 'hamtat-3-' + b[0]); await tryck('[data-act=dres][data-v="1"]'); await vanta(300);
  }
  await h.klar();
});
