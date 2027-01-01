/* Kategorin Flaggor (2.40.0): bilden syns från början på tv:n och telefonerna, och samma land kommer inte två gånger.
     node tv/test/flaggor.js [mapp för skärmbilder] */
const fs = require('fs'), path = require('path');
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta({}), { tf, tv, tryck } = h, e = (f, a) => tf.evaluate(f, a);
  const F = await e(() => FLAGGOR), nr = n => F.filter(f => f[2] === n).length;
  kolla(F.every(f => f.length === 5 && f[1] && f[4] && fs.existsSync(path.join(__dirname, '../bild/fl-' + f[0] + '.webp'))), `${F.length} flaggor har bild, land och fakta`);
  kolla(new Set(F.map(f => f[1])).size === F.length && new Set(F.map(f => f[0])).size === F.length, 'inget land är med två gånger');
  kolla([1, 2, 3, 4, 5].every(n => nr(n) >= 15), 'minst 15 per nivå'); kolla([2, 3, 4, 5].every(g => F.filter(f => f[3] === g).length >= 5), 'flaggor för alla barn från 5 år');
  await tryck('[data-act=variant][data-v=snabb]'); await tryck('[data-act=start]'); await h.vy('plan');
  await e(() => { S.spec = [{}, {}, {}]; S.dbl = [[], [], []]; S.klipprutor = [[], [], []]; S.barn = S.names.map(() => 0); if (!curRound().cats.some(k => k.t === 'Flaggor')) bytKategori(0, 'Flaggor'); render(); });
  const c = await e(() => curRound().cats.findIndex(k => k.t === 'Flaggor'));
  /* Japans vita flagga är svårast att se mot kortet. */
  await e(c => { curRound().cats[c].q[0] = ['Vilket lands flagga är det här?', 'Japan', 'b-' + hash('flagga jp')]; render(); }, c);
  await tryck(`#cell-${c}-0`); await h.vy('fraga'); kolla(h.lage.fraga.bild.skarp && h.lage.fraga.bild.fil === 'fl-jp.webp' && !('a' in h.lage.fraga), 'flaggan är skarp från början och svaret följer inte med');
  await tills(() => tv.evaluate(() => { const k = document.querySelector('canvas'); return k && k.width > 50; }), 'flaggan på tv:n'); await h.ryms('flaggan'); await h.bild(tv, 'flagga-1-tv'); await h.bild(tf, 'flagga-1-telefon');
  await e(() => { S.open.snabb = 0; S.open.sfran = Date.now(); commit(); }); await h.visaSvar(); await h.bild(tf, 'flagga-2-svar'); kolla(/Japan/.test(await tf.innerText('#modal')) && /uppgående/.test(await tf.innerText('#modal')), 'landet och fakta visas med svaret');
  await tryck('[data-act=dres][data-v="1"]'); await vanta(200); await h.bild(tv, 'flagga-3-resultat', 1500);
  kolla(await e(() => D.spelade.has(FLAGGID.get('fl-jp.webp'))), 'flaggan är spelad');
  const r = await e(() => { const ut = new Set(); for (let i = 0; i < 300; i++) { NASTA = {}; const b = nastaBild(false, 'Världen'); if (b) ut.add(b[0]); } const i = idnISpelet(); return { jp:ut.has('fl-jp.webp'), dubbel:[...ut].filter(f => FLAGGID.has(f) && i.has(FLAGGID.get(f))) }; });
  kolla(!r.jp && !r.dubbel.length, 'den kommer inte som suddig bild, och inte de som ligger i spelet');
  kolla(await e(() => { markeraBild({ fil:'fl-br.webp' }); return arSpelad(FLAGGID.get('fl-br.webp')); }), 'en suddig flagga som har visats räknas som spelad i Flaggor');
  await e(() => { S.variant = 'tur'; S.open = null; TVRES = null; S.barn = [0, 6, 0].concat(S.names.slice(3).map(() => 0)); S.turn = 0; render(); }); await tryck(`#cell-${c}-1`); await h.vy('fraga');
  kolla(await e(() => S.open.barn && S.open.barn.tema === 'Flaggor' && FRAGEFOTO.has(S.open.barn.id)) && h.lage.fraga.bild, 'ett barn får en flagga för sin ålder när man turas om'); await h.bild(tv, 'flagga-4-barn');
  await h.klar();
});
