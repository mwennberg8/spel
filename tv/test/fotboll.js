/* Fotboll (2.21.0): spelarfotona hos vuxna och barn, på telefonen, tv:n och i båda spelvarianterna.
     node tv/test/fotboll.js [mapp för skärmbilder] */
const fs = require('fs'), path = require('path');
const { starta, kor, kolla, tills, vanta, assert } = require('./hjalp');
kor(async () => {
  const h = await starta(), { tf, tv, tryck, bild, vy, ryms } = h, e = (f, a) => tf.evaluate(f, a);

  console.log('Innehållet');
  const r = await e(() => ({ sp:SPELARE, v:INBYGGDA.filter(f => f.kat === 'Fotboll').map(f => f.niva), b:BARNINB.filter(f => f.tema === 'Fotboll').map(f => f.niva), id:[...FRAGEFOTO].filter(([, f]) => f.fil.startsWith('sp-')).map(([id]) => id), lic:SPELARE.map(s => licUrl(s[6])) }));
  const per = l => [1, 2, 3, 4, 5].map(n => l.filter(x => x === n).length); console.log('  vuxna per nivå', per(r.v).join(' '), '· barn per åldersgrupp', per(r.b).join(' '));
  kolla(per(r.v).every(n => n >= 5) && per(r.b).every(n => n >= 7), 'frågor på alla nivåer och i alla åldrar');
  kolla(new Set(r.id).size === r.sp.length && r.sp.every(s => fs.existsSync(path.join(__dirname, '../bild/sp-' + s[0] + '.webp')) && s[4] && s[5] && s[6] && /^https:\/\/commons\.wikimedia\.org\//.test(s[7])), 'varje foto finns och har fotograf, licens och källa');
  kolla(r.lic.every(u => /^https:\/\/creativecommons\.org\/(licenses\/by(-sa)?\/[234]\.0(\/at)?|publicdomain\/zero\/1\.0)\/$/.test(u)), 'licenserna länkas rätt');

  await tryck('[data-act=pbort][data-p="5"]'); await tryck('[data-act=pbort][data-p="4"]');
  for (const [i, n] of ['Markus', 'Anna', 'Lisa', 'Olle'].entries()) await tf.fill('#p' + i, n);
  await tryck('[data-act=start]'); await vy('plan');
  const lagg = async (nyckel, extra = {}) => { await e(([nyckel, extra]) => { S.open = null; TVRES = null; S.used = S.used.map(() => []); S.dbl = S.dbl.map(() => ['5-4']); S.spec = S.dbl.map(() => ({})); S.scores = [0, 0, 0, 0]; S.barn = [0, 0, 0, 0]; S.barnAnv = []; S.turn = 3; Object.assign(S, extra);
    const k = curRound().cats[0], f = INBYGGDA.find(x => x.id === 'b-' + hash('foto ' + nyckel)); k.t = 'Fotboll'; k.q[0] = [f.q, f.a, f.id]; render(); }, [nyckel, extra]); };
  const ritad = (s, sel = '#bildc') => s.evaluate(sel => { const c = document.querySelector(sel); if (!c || c.width < 300) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length - 8; i += 400) k += Math.abs(d[i] - d[i + 4]); return c.height >= 700 && k > 0; }, sel);

  console.log('Vuxen, i tur och ordning');
  await lagg('messi'); for (let i = 0; i < 60 && !h.lage.forladda.includes('sp-messi.webp'); i++) await new Promise(k => setTimeout(k, 50));
  kolla(h.lage.forladda.includes('sp-messi.webp'), 'fotot laddas i förväg'); await tryck('#cell-0-0'); const f = (await vy('fraga')).fraga;
  kolla(f.bild.skarp && !f.bild.foto && f.poang === 100 && !JSON.stringify(h.lage.fraga).includes('Lionel'), 'fotot kommer utan svar och med vanliga poäng');
  await tills(() => ritad(tf), 'fotot på telefonen'); await tills(() => ritad(tv), 'fotot på tv:n'); kolla(!(await h.tvText()).includes('POÄNG JUST NU') && !await tf.locator('[data-act=stopp]').count(), 'skarpt direkt, utan Stanna bilden'); await bild(tf, 'fotboll-1-telefon'); await bild(tv, 'fotboll-1-tv'); await ryms('fotofrågan');
  await h.visaSvar(); kolla(/Bryan Berlin.*CC BY-SA 4\.0/.test((await tf.innerText('.foto'))) && (await tf.innerText('#modal')).includes('Guldbollen'), 'svaret med fakta, fotograf och licens'); await tryck('[data-act=dres][data-v="1"]'); await tills(() => h.lage.res, 'resultatet');
  await tills(() => ritad(tv), 'fotot med svaret'); kolla((await h.tvText()).includes('Bryan Berlin (beskuret), CC BY-SA 4.0') && (await h.tvText()).includes('Lionel Messi'), 'tv:n visar svaret, fotot och licensen'); await bild(tv, 'fotboll-2-svar', 900); await ryms('fotosvaret');
  kolla(await e(() => arSpelad('b-' + hash('foto messi')) && !barnPool().filter(f => !arSpelad(f.id)).some(f => f.a === 'Lionel Messi' && f.q.includes('bilden'))), 'ett spelat foto kommer inte igen, inte hos barnen heller');
  await lagg('kane'); await tryck('#cell-0-0'); await vy('fraga'); await e(() => tvTryck({ act:'tvsvar', nyckel:tvNyckel() })); await tills(() => h.lage.fraga.a, 'svaret på tv:n'); await ryms('svaret med fjärrkontrollen'); kolla((await h.tvText()).includes('Harry Kane') && (await h.tvText()).includes('CC BY-SA'), 'svaret visas från fjärrkontrollen');

  console.log('Barn');
  await e(() => { D.spelade.clear(); }); await lagg('kane', { barn:[8, 0, 0, 0] });
  const val = await e(() => { const ut = []; for (let i = 0; i < 300; i++) { const b = valjBarn(null, 'Fotboll'); ut.push([b.tema, BARNINB.find(x => x.id === b.id).niva, FRAGEFOTO.has(b.id)]); } return ut; });
  kolla(val.every(([t, n]) => t === 'Fotboll' && n === 3) && val.some(x => x[2]) && val.some(x => !x[2]), 'ett barn på 8 år får fotbollsfrågor för sin ålder, med och utan foto');
  await lagg('kane', { barn:[10, 0, 0, 0] }); kolla(!await e(() => { for (let i = 0; i < 400; i++) if (valjBarn(null, 'Fotboll').id === 'b-' + hash('foto kane')) return true; return false; }), 'fotot i en vuxens ruta kommer inte till barnet');
  await lagg('kane', { barn:[8, 0, 0, 0] }); await e(() => { const v = valjBarn; window.valjBarn = () => { const f = BARNINB.find(x => x.id === 'b-' + hash('foto haaland')); return { id:f.id, q:f.q, a:f.a, tema:f.tema }; }; }); await tryck('#cell-0-0'); await tills(() => h.lage.fraga && h.lage.fraga.bild, 'barnets foto'); await tills(() => ritad(tf), 'fotot'); kolla(h.lage.fraga.barn && h.lage.fraga.bild.fil === 'sp-haaland.webp', 'barnet får ett foto, som barnfråga'); await bild(tf, 'fotboll-3-barn'); await bild(tv, 'fotboll-3-barn-tv'); await ryms('barnets foto');

  console.log('Snabbast på knappen');
  await lagg('isak', { variant:'snabb' }); await tryck('#cell-0-0'); await vy('fraga'); await tills(() => ritad(tv), 'fotot'); await ryms('fotot i snabbast'); await tryck('[data-act=knapp][data-s="1"]'); await h.visaSvar(); await tryck('[data-act=dres][data-v="1"]'); kolla(await e(() => S.scores[1]) === 100, 'vanliga poäng även i Snabbast på knappen');
  const nat = await e(() => { TVK.pa = false; NATRES = null; S.used = S.used.map(() => []); render(); S.open = { c:0, r:0, phase:'q' }; render(); const l = natLageData(); return l; }); kolla(nat.fraga.bild.skarp && nat.fraga.bild.fil === 'sp-isak.webp' && !JSON.stringify(nat).includes('Alexander'), 'spelarnas telefoner får fotot utan svar');
  await e(() => { S.open = null; Bild.hamta(bildUrl('sp-finnsinte.webp')); FRAGEFOTO.get('b-' + hash('foto isak')).fil = 'sp-finnsinte.webp'; S.open = { c:0, r:0, phase:'q' }; render(); }); await tills(async () => /gick inte att ladda/i.test(await tf.innerText('#modal')), 'felet'); await tryck('[data-act=nyfraga]'); kolla(!/gick inte att ladda/i.test(await tf.innerText('#modal')), 'går fotot inte att ladda kan man ta en ny fråga');
  await h.klar();
});
