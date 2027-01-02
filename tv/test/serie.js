/* Bildserier (2.48.0, Markus 2027-01-02): fem bilder som pekar på samma svar, lättare för varje bild och färre poäng.
     node tv/test/serie.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta, assert } = require('./hjalp.js');
const fs = require('fs'), path = require('path');
kor(async () => {
  const h = await starta({}), { tf, tv, tryck } = h, e = (f, a) => tf.evaluate(f, a), mapp = path.join(__dirname, '..', 'bild');

  const trycker = i => e(i => { const b = document.createElement('button'); Object.assign(b.dataset, { act:'knapp', s:String(i), tv:'1' }); document.body.append(b); b.click(); b.remove(); }, i);

  console.log('Listan');
  const L = await e(() => ({ S:SERIER, F:SERIEFOTO, kat:[...new Set(INBYGGDA.map(f => f.kat))] }));
  kolla(L.S.length > 90 && new Set(L.S.map(s => s[0])).size === L.S.length && new Set(L.S.map(s => s[3])).size === L.S.length, `${L.S.length} serier, alla med eget svar`);
  assert.deepEqual(L.S.filter(s => !s[2].endsWith('?') || !s[3] || !s[5] || s[6].length !== 5 || new Set(s[6].map(b => b[1])).size !== 5 || ![0, 1, 2].includes(s[4]) || s[6].some(b => !b[0] || !L.F[b[1]])).map(s => s[0]), []); kolla(true, 'varje serie har fråga, svar, fakta och fem olika bilder');
  assert.deepEqual(L.S.flatMap(s => s[1].split(';')).filter(k => !L.kat.includes(k)), []); kolla(true, 'kategorierna finns');
  assert.deepEqual(L.F.filter(f => !fs.existsSync(path.join(mapp, f[0])) || !f[1] || /&\w*#?\w+;/.test(f[1]) || !/^https:/.test(f[2])), []); kolla(true, 'alla foton har en fil, en fotograf och en adress');
  assert.deepEqual(L.S.filter(s => s[2].toLowerCase().includes(s[3].toLowerCase())).map(s => s[0]), []); kolla(true, 'frågan avslöjar inte svaret');

  console.log('Lottningen');
  for (const [i, n] of ['Kim', 'Anna', 'Lisa', 'Olle'].entries()) await tf.fill('#p' + i, n);
  await e(() => { S.variant = 'snabb'; render(); });
  await tryck('[data-act=visaregler]'); kolla(/Bildserie:/.test(await tf.innerText('.rules')), 'reglerna nämner bildserien'); await tryck('[data-act=visaregler]');
  await h.utanFoton(); await tryck('[data-act=start]'); await h.vy('plan');
  const lott = await e(() => { const ut = []; for (let i = 0; i < 60; i++) { S.spec = undefined; S.klipprutor = undefined; S.dbl = S.dbl.map(() => pickDoubles()); NASTASERIE = {};
    const r = [], c = curRound().cats; for (let k = 0; k < 6; k++) for (let x = 0; x < 5; x++) if (specI(k, x) === 'serie') r.push(k); const har = c.filter(k => serierKvar(k.t).length).length;
    ut.push([r.length, new Set(r).size, har, new Set(r.map(k => nastaSerie(c[k].t).id)).size, Object.keys(S.spec[0]).some(x => S.dbl[0].includes(x)), Object.values(S.spec[0]).filter(t => t === 'bild').length]); } return ut; });
  kolla(lott.every(([n, k, har, olika, dbl]) => n === Math.min(2, har) && k === n && olika === n && !dbl), 'två per omgång, i olika kategorier, aldrig samma serie och aldrig på en dubbelruta');
  kolla(await e(() => { S.variant = 'tur'; const n = [0,1,2,3,4,5].every(c => [0,1,2,3,4].every(r => specI(c, r) !== 'serie')); S.variant = 'snabb'; lsSet('fk-regler', { serie:false }); const a = [0,1,2,3,4,5].every(c => [0,1,2,3,4].every(r => specI(c, r) !== 'serie')); lsSet('fk-regler', {}); return n && a; }), 'inte i Turas om, och går att stänga av');

  /* Lägger en serie i ruta 0-3 (400 poäng) och öppnar den. */
  const spola = async k => { await e(k => { T.left = k; }, k); await vanta(140); await e(() => { tvSkicka(); }); await vanta(160); };
  const lagg = async (nyckel, cell = '0-3') => { await e(([id, cell]) => { S.open = null; TVRES = null; S.used = S.used.map(() => []); S.dbl = S.dbl.map(() => []); S.klipprutor = S.dbl.map(() => []); S.spec = S.dbl.map(() => ({ [cell]:'serie' })); const s = SERIER.find(x => x[0] === id), k = curRound().cats[+cell[0]];
      k.t = s[1].split(';')[0]; lsSet('fk-media', []); D.spelade = new Set(); NASTASERIE = {}; const v = NASTASERIE[norm(k.t)] = SERIELISTA.find(x => x.id === 's-' + id); if (window.bytt) bytt[0].niva = bytt[1]; window.bytt = [v, v.niva]; v.niva = medBarn() ? 1 : 2; S.t++; render(); }, [nyckel, cell]); await vanta(250); };
  /* Serien får högsta nivån medan den provas, annars byter nastaSerie ut den mot en klurig. */
  const oppna = async (nyckel, cell = '0-3') => { await lagg(nyckel, cell); await tryck('#cell-' + cell); await h.vy('fraga'); await vanta(350); };
  const rutor = sida => sida.evaluate(() => { const c = document.getElementById('bildc'), x = c.getContext('2d'), m = (a, b) => { const d = x.getImageData(a, b, 110, 16).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 16) { s += Math.abs(d[i] - 0x16) + Math.abs(d[i + 1] - 0x36) + Math.abs(d[i + 2] - 0x2f); n++; } return s / n > 12; }; return [c.width, c.height, [0,1,2,3,4].map(i => m(i * 146.4 + 12, 561) ? 1 : 0).join('')]; });

  console.log('Frågan på tv:n och telefonen');
  await lagg('kaffe'); kolla(await e(() => { const v = forladda(), s = nastaSerie(curRound().cats[0].t); return s.bilder.every(b => v.includes(b.fil)); }), 'alla fem bilderna laddas i förväg');
  await e(() => { window.spelat = []; const f = ljud; ljud = n => { spelat.push(n); f(n); }; }); await tv.evaluate(() => { window.spelat = []; Ljud.spela = n => spelat.push(n); });
  await tryck('#cell-0-3'); await h.vy('fraga'); await vanta(400);
  const svar = await e(() => S.open.bild.a);
  kolla(h.lage.fraga.kat.endsWith(' · Bildserie') && h.lage.timer.dur === 40 && h.lage.fraga.bild.serie.length === 5, 'tv:n får serien och 40 sekunder');
  kolla(!new RegExp('"' + svar + '"').test(JSON.stringify(h.lage.fraga)) && !JSON.stringify(h.lage.fraga).includes('kvarn'), 'men inte svaret eller vad bilderna föreställer');
  await spola(39); const B = [];
  for (const [i, left] of [39, 31, 23, 15, 7].entries()) { await spola(left); await vanta(150); const t = await tv.innerText('.bildp'), m = await tf.innerText('#modal .qmeta .bildp'), r = await rutor(tv), r2 = await rutor(tf); B.push([t, m]);
    kolla(t === String([800, 640, 480, 320, 160][i]) && m === t, `bild ${i + 1} ger ${t} poäng`); kolla(r[0] === 720 && r[2] === '1'.repeat(i + 1).padEnd(5, '0') && r2[2] === r[2], 'rätt antal bilder syns'); if (i === 0 || i === 2) { await h.bild(tv, 'serie-1-tv-' + (i + 1)); await h.bild(tf, 'serie-1-styr-' + (i + 1), 50); await h.ryms('bild ' + (i + 1)); } }
  kolla((await tv.evaluate(() => spelat.filter(x => x === 'nybild').length)) === 4 && !(await e(() => spelat.includes('nybild'))), 'tv:n plingar fyra gånger, telefonen är tyst');
  await spola(.1); await vanta(400); kolla(await e(() => S.open && S.open.phase === 'q' && T.left === 0) && await tv.innerText('.bildp') === '160', 'när tiden är ute står sista bilden kvar och går att svara på');

  console.log('Tryck, fel och kö');
  await oppna('tennis'); await spola(20); await trycker(1); await vanta(200);
  kolla(await e(() => S.open.snabb === 1 && S.open.bild.poang === 480 && S.open.bild.left > 18) && await tv.innerText('.bildp') === '480', 'bilden och poängen stannar på 480'); await h.bild(tv, 'serie-2-svarar');
  await vanta(900); kolla((await rutor(tv))[2] === '11100', 'inga fler bilder medan någon svarar');
  await e(() => { S.open.sfran = Date.now(); }); await h.visaSvar(); await vanta(150); kolla(/−240/.test(await tf.innerText('[data-act=dres][data-v="0"]')) && /\+480/.test(await tf.innerText('[data-act=dres][data-v="1"]')), 'Rätt ger 480 och Fel kostar hälften'); await h.bild(tf, 'serie-3-doma');
  kolla((await rutor(tf))[2] === '11111' && /Foton: .+, .+, .+, .+, .+, CC BY 2\.0/.test(await tf.innerText('.foto')) && await tf.locator('.foto a').count() === 6, 'svaret visar alla bilderna och fotograferna');
  kolla(await e(() => document.documentElement.scrollWidth <= innerWidth), 'ryms på 360 px');
  await tryck('[data-act=dres][data-v="0"]'); await vanta(250);
  kolla(await e(() => S.scores[1] === -240 && S.open.snabb == null && !S.open.bild.poang && T.dur === 40 && T.left > 18 && T.left <= 20) && h.lage.fraga.oppen, 'fel svar: serien fortsätter där den var, och de andra får trycka');
  await spola(3); await trycker(2); await vanta(200); kolla(await e(() => S.open.bild.poang) === 160 && await e(() => avdrag(S.open)) === 80, 'sista bilden ger 160, fel kostar 80');
  await e(() => { S.round = 0; }); kolla(await e(() => { const o = { c:0, r:0, bild:{ serie:[], poang:40 } }; return avdrag(o) === 20; }), 'och 40 poäng kostar 20, inte 50');
  await tryck('[data-act=dres][data-v="1"]'); await tills(() => h.lage.res, 'resultatet'); await vanta(1200);
  kolla(await e(() => S.scores[2]) === 160, 'rätt svar ger bildens poäng'); const tt = await h.tvText(); kolla(/gräs/.test(tt) && /Foto: /.test(tt) && (await rutor(tv))[2] === '11111', 'tv:n visar svaret, vad bilderna var och fotograferna'); await h.bild(tv, 'serie-4-res'); await h.ryms('resultatet');

  /* Serien med längst text, och en utropad ledare. */
  const langst = await e(() => SERIELISTA.map(s => [s.id.slice(2), serieFakta(s.id).length + s.bilder.map(b => b.foto).join().length + s.a.length]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]));
  for (const id of langst) { await oppna(id); await trycker(3); await vanta(150); await h.visaSvar(); await e(() => { S.scores[3] = 0; }); await tryck('[data-act=dres][data-v="1"]'); await tills(() => h.lage.res && h.lage.res.bild, 'resultatet'); await vanta(1100); await h.bild(tv, 'serie-4-lang-' + id); await h.ryms('långa texten i ' + id); }

  console.log('Bara en gång');
  kolla(await e(id => { const s = SERIELISTA.find(x => x.id === 's-' + id); return (lsGet('fk-media', []) || []).includes(s.id) && D.spelade.has(s.id) && s.kat.every(k => !serierKvar(k).includes(s)); }, langst[1]), 'serien är slut i alla sina kategorier, och delas med de andra enheterna');
  await oppna('golf'); await tryck('[data-act=nyfraga]'); await vanta(200); kolla(await e(() => S.open.bild && S.open.bild.serie && S.open.bild.id !== 's-golf' && (lsGet('fk-media', []) || []).includes('s-golf') && T.left > 39), 'Redan fått ger en ny serie från början');
  await e(() => { SERIELISTA.forEach(s => D.spelade.add(s.id)); }); await tryck('[data-act=nyfraga]'); await vanta(150); kolla(await e(() => !S.open.bild && T.dur === 30), 'är alla visade blir det en vanlig fråga');
  await e(() => { S.open = null; lsSet('fk-media', []); D.spelade = new Set(SERIELISTA.slice(0, -5).map(s => s.id)); render(); }); kolla(await e(() => mediaSnartSlut().some(m => m.namn === 'Bildserier' && m.kvar === 5)), 'startsidan säger till när de börjar ta slut');

  console.log('Trasig bild och ångra');
  await tf.route(/se-.*\.webp/, r => r.abort()); await e(() => { D.spelade = new Set(); }); await oppna('volvo', '1-1'); await tills(async () => /gick inte att ladda/i.test(await tf.innerText('#modal')), 'felet'); await tryck('[data-act=nyfraga]'); await vanta(100); kolla(await e(() => S.open && !S.open.bild), 'går bilderna inte att ladda blir det en vanlig fråga'); await tf.unroute(/se-.*\.webp/);

  console.log('Lås med barn');
  await e(() => { S.open = null; S.barn = [0, 7, 0, 0]; lsSet('fk-regler', { las:true, lassek:8 }); render(); });
  await oppna('kaffe', '0-0'); kolla(await e(() => T.dur === 48 && arLast(S.open) && S.open.bild.poang === undefined) && h.lage.fraga.las === 40 && /öppnas om/.test(await h.tvText()), 'första bilden visas 8 sekunder längre medan knapparna är låsta'); await h.ryms('låst serie');
  await spola(40.1); await vanta(300); kolla(await e(() => !arLast(S.open)) && h.lage.fraga.oppen && await tv.innerText('.bildp') === '200', 'sedan öppnas de, på dubbla poängen');
  kolla(await e(() => { D.spelade = new Set(); lsSet('fk-media', []); for (let i = 0; i < 60; i++) for (const k of ['Film & TV', 'Världen', 'Mat & dryck']) { NASTASERIE = {}; if (nastaSerie(k).niva !== 1) return false; } return true; }), 'med barn kommer serierna som passar barn först');
  kolla(await e(() => { for (const s of SERIELISTA) if (s.niva === 1) D.spelade.add(s.id); const a = []; for (let i = 0; i < 30; i++) { NASTASERIE = {}; a.push(nastaSerie('Världen').niva); } D.spelade = new Set(); return a.every(x => x === 0); }), 'när de är slut kommer de kluriga ändå sist med barn');
  await e(() => { S.open = null; S.barn = [0, 0, 0, 0]; lsSet('fk-regler', { las:false }); render(); });
  kolla(await e(() => { for (let i = 0; i < 40; i++) { NASTASERIE = {}; for (const k of ['Film & TV', 'Världen', 'Mat & dryck', 'Historia', 'Musik', 'Böcker']) if (nastaSerie(k).niva !== 2) return false; } return true; }), 'utan barn kommer de kluriga serierna först');
  kolla(await e(() => { NASTASERIE = {}; const a = nastaSerie('Världen'); let lika = true; for (let i = 0; i < 20; i++) lika = lika && nastaSerie('Världen') === a; S.barn = [0, 7, 0, 0]; const b = nastaSerie('Världen').niva; S.barn = [0, 0, 0, 0]; const c = nastaSerie('Världen').niva; for (const s of SERIELISTA) if (s.niva === 2) D.spelade.add(s.id); const d = nastaSerie('Världen').niva; D.spelade = new Set(); NASTASERIE = {}; return lika && b === 1 && c === 2 && d === 0; }), 'nästa serie ligger fast men byts när barn kommer eller går, och är de kluriga slut kommer de andra');

  console.log('Spelarnas telefoner utan tv, och plattan');
  await oppna('tennis'); await spola(22); const nat = await e(() => natLageData()); await e(() => { S.open.snabb = null; });
  const pos = async (b, hojd, namn, lage) => { const c = await h.b.newContext({ viewport:{ width:b, height:hojd }, deviceScaleFactor:2, isMobile:true, hasTouch:true, serviceWorkers:'block' }), s = await c.newPage(); s.on('pageerror', f => h.fel.push(f.message));
    await s.route(/\/knapp[/?]/, () => {}); await s.goto(h.bas + 'knapp.html#127.0.0.1:9/abcdefgh23'); await s.evaluate(x => { varv++; kontakt = 'ok'; lage = Object.assign({ oppnar:0 }, x, { tid:klocka.nu() }); jag = { i:1, n:x.spelare[1].n, antal:x.spelare.length }; tryckt = 0; ritaKort(); rita(); }, lage);
    await tills(async () => (await rutor(s))[2] === (lage.res ? '11111' : '11100'), 'bilderna på ' + namn); await vanta(300); await h.bild(s, 'serie-5-' + namn); return [s, c]; };
  for (const [b, hh] of [[360, 640], [390, 780]]) { const [s, c] = await pos(b, hh, 'telefon-' + b, nat); kolla(await s.evaluate(() => document.querySelector('.poang').textContent === '480 poäng' && document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth), `serien ryms på ${b} × ${hh}, med poängen`);
    kolla((await rutor(s))[0] === 720 && await s.evaluate(() => document.getElementById('bildc').getBoundingClientRect().width > 170), 'bilden är stor nog'); await c.close(); }
  const res = await e(() => { frysBild(S.open); S.open.phase = 'a'; S.open.ingen = true; const r = natLageData(); return r; }); { const [s, c] = await pos(360, 640, 'telefon-svar', Object.assign({}, res, { fraga:null })); kolla((await rutor(s))[2] === '11111' && await s.evaluate(() => /Foto: /.test(document.getElementById('kort').textContent) && document.documentElement.scrollWidth <= innerWidth), 'svaret visar alla bilderna'); await c.close(); }
  await e(() => { S.open = null; TVK.pa = false; TVS = 'av'; render(); });
  for (const [b, hh] of [[1000, 700], [1280, 800], [800, 1100]]) { await tf.setViewportSize({ width:b, height:hh }); await lagg('tennis'); await tryck('#cell-0-3'); await vanta(300); await e(() => { T.left = 22; }); await vanta(200); await h.bild(tf, 'serie-6-platta-' + b);
    kolla((await rutor(tf))[2] === '11100' && await e(() => { const c = document.getElementById('bildc').getBoundingClientRect(), k = document.querySelector('.qcard'); return c.width > 200 && c.top >= 0 && c.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth && k.scrollWidth <= k.clientWidth + 1; }), `plattan ${b} × ${hh}`); }
  await e(() => { spelat.length = 0; T.left = 16.2; }); await vanta(500); kolla(await e(() => spelat.includes('nybild')), 'utan tv plingar den som styr');
  await tf.setViewportSize({ width:360, height:780 }); await vanta(150); await h.bild(tf, 'serie-7-telefon-utan-tv'); kolla(await e(() => document.documentElement.scrollWidth <= innerWidth), 'och 360 px');
  await h.klar();
});
