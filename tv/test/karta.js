/* Kartnålen: alla flyttar världskartan under en nål på sin telefon och närmast får poängen. Med tv-appens
   riktiga server och tre telefoner.
     node tv/test/karta.js [mapp för skärmbilder] */
const fs = require('fs'), path = require('path');
const Karta = { km:(a, b) => { const r = Math.PI / 180; return 12742 * Math.asin(Math.sqrt(Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2)); }, kod:(a, b) => Math.floor((90 - a) * 16) * 5760 + Math.floor((b + 180) * 16) };
const hjalp = require('./hjalp.js'), { starta, kor, kolla, tills, vanta } = hjalp;
const { KARTNAL:K0, KARTBILD } = require('../../kartnal.js'), { NARMAST } = require('../../narmast.js'), KARTNAL = K0.concat(require('../../hamtat.js').kartnal);
const PORT = 8797, hamta = (vag, o) => hjalp.hamta(PORT, vag, o);

kor(async () => {
  let slut = false, sistaLage = '';
  const server = await hjalp.tvServer(PORT);
  const h = await starta({ fore: async h => {
    await h.tv.exposeFunction('tillKnappar', (n, j) => { sistaLage = j; server.skriv(`KNAPPAR ${n} ${j}`); });
    await h.tv.addInitScript(p => { window.med = '[]'; Object.assign(window.TvApp, { info:() => JSON.stringify({ ip:'127.0.0.1', port:p, kod:'K7PD', knappkod:'KN4P' }), knappar:(n, j) => window.tillKnappar(n, j), knappsida(){}, kopplade:() => window.med }); }, PORT);
  } });
  h.stopp = () => { slut = true; server.stopp(); };
  const { tv, tf } = h, ORIGIN = { headers:{ Origin:'https://mwennberg8.github.io' } };
  (async () => { let n = -1; while (!slut) { try { const r = JSON.parse((await hamta(`/fjarr?k=K7PD&efter=${n}`, ORIGIN)).t); if (n >= 0) for (const t of r.tryck) await tf.evaluate(x => tvTryck(x), t); n = r.n; } catch(e) { await vanta(100); } } })();

  console.log('Frågorna och kartan');
  const r = await tf.evaluate(() => ({ kat:[...new Set(INBYGGDA.map(f => f.kat))], id:KARTFRAGOR.concat(ARFRAGOR, NARMFRAGOR).map(f => f.id), n:KARTFRAGOR.length, par:KARTFRAGOR.filter(f => f.par && !INBYGGDA.some(x => x.id === f.par)).length, m:KARTFRAGOR.filter(f => !f.fakta || !f.a).length,
    fel:KARTFRAGOR.filter(f => { const p = Karta.pos(Karta.kod(...f.plats)); return Karta.km(p, { lat:f.plats[0], lon:f.plats[1] }) > 6; }).map(f => f.a), storst:Karta.kod(-89.99, 179.99), oslo:Math.round(Karta.km({ lat:59.33, lon:18.07 }, { lat:59.91, lon:10.75 })) }));
  kolla(r.n === KARTNAL.length + KARTBILD.length && r.n >= 200 && new Set(r.id).size === r.id.length && !r.par && !r.m, r.n + ' kartfrågor, inga dubbletter, alla kompletta');
  kolla(KARTNAL.every(k => r.kat.includes(k[0]) && k[1] >= 1 && k[1] <= 5 && Math.abs(k[4]) < 80 && Math.abs(k[5]) <= 180) && KARTBILD.every(k => fs.existsSync(path.join(__dirname, '../bild/pl-' + k[0] + '.webp'))), 'kategorier, nivåer, platser och bilder finns');
  kolla(!r.fel.length && r.storst < 8 ** 8 && Math.abs(r.oslo - 416) < 6, 'platsen ryms i åtta siffror, är rätt på några kilometer, och Stockholm–Oslo är ' + r.oslo + ' km');

  console.log('Lottningen');
  await h.tryck('[data-act=variant][data-v=snabb]'); await tills(() => h.lage && h.lage.snabb, 'varianten');
  for (const p of ['5', '4', '3']) { const l = tf.locator(`[data-act=pbort][data-p="${p}"]`); if (await l.count()) await l.click(); }
  await tf.fill('#p0', 'Markus'); await tf.fill('#p1', 'Sara'); await tf.fill('#p2', 'Lisa');
  await h.utanFoton(); await h.tryck('[data-act=start]'); await h.vy('plan');
  const lott = await tf.evaluate(() => { ['Världen', 'Djur', 'Sport', 'Historia', 'Musik', 'Film & TV'].forEach((t, i) => { curRound().cats[i].t = t; }); const ut = []; for (let i = 0; i < 30; i++) { S.spec = null; S.dbl = S.dbl.map(() => pickDoubles()); specI(0, 0); const l = []; for (let c = 0; c < 6; c++) for (let r = 0; r < 5; r++) if (arNarm(specI(c, r))) l.push([specI(c, r), c]); ut.push(l); } return ut; });
  kolla(lott.every(l => ['karta', 'ar', 'narm'].every(t => l.filter(x => x[0] === t).length === 2) && new Set(l.filter(x => x[0] === 'karta').map(x => x[1])).size === 2), 'två kartrutor per omgång, i olika kategorier');
  kolla(await tf.evaluate(() => { lsSet('fk-regler', { karta:false }); const n = [0,1,2,3,4,5].some(c => [0,1,2,3,4].some(r => specI(c, r) === 'karta')); lsSet('fk-regler', {}); return !n; }), 'går att stänga av för sig');

  const G = [];
  for (const i of [0, 1, 2]) {
    const s = await (await h.b.newContext({ viewport:{ width:360, height:i === 2 ? 560 : 720 }, deviceScaleFactor:2, isMobile:true, hasTouch:true })).newPage();
    s.setDefaultTimeout(5000); s.on('pageerror', e => h.fel.push('telefon ' + i + ': ' + e.message));
    await s.goto(`http://127.0.0.1:${PORT}/?k=KN4P`); await s.locator('.namn button').nth(i).tap(); G.push(s);
  }
  kolla(await tf.evaluate(() => { const f = KARTFRAGOR.find(x => x.par); idnISpelet = () => new Set([f.par]); const med = narmKvar(f.kat, 'karta').some(x => x.id === f.id); idnISpelet = () => new Set(); const utan = narmKvar(f.kat, 'karta').some(x => x.id === f.id); return !med && utan; }), 'samma bild kommer inte två gånger i ett spel');
  const oppna = async (svar, cell = '0-3') => {
    await tf.evaluate(([svar, cell]) => { TVRES = null; S.used = S.used.map(() => []); S.dbl = S.dbl.map(() => []); S.spec = S.dbl.map(() => ({ [cell]:'karta' })); S.klipprutor = S.dbl.map(() => []); const f = KARTFRAGOR.find(x => x.a.startsWith(svar)); curRound().cats[+cell[0]].t = f.kat; lsSet('fk-media', KARTFRAGOR.filter(x => x !== f && x.kat === f.kat).map(x => x.id)); S.scores = [0, 0, 0]; render(); }, [svar, cell]);
    await h.tryck('#cell-' + cell); await h.vy('fraga'); for (const s of G) await s.locator('#kartval canvas').waitFor().catch(async e => { console.log(h.fel, sistaLage.slice(0, 900), await s.evaluate(() => [typeof Karta, document.body.innerText.slice(0, 300), document.getElementById('kartval').outerHTML.slice(0, 200)])); throw e; });
    for (const s of G) await tills(() => s.evaluate(() => !/Hämtar/.test(document.querySelector('#kartval p').textContent)), 'kartan');
  };
  /* Drar kartan med ett eller två fingrar, med riktiga pekhändelser. isar = hur långt isär fingrarna är före och efter. */
  const dra = async (s, sel, dx, dy, isar) => {
    const cdp = await s.context().newCDPSession(s), b = await s.locator(sel).boundingBox(), mx = b.x + b.width / 2, my = b.y + b.height / 2, ut = (typ, t) => cdp.send('Input.dispatchTouchEvent', { type:typ, touchPoints:t == null ? [] : isar ? [-1, 1].map((f, id) => ({ x:mx + dx * t + f * (isar[0] + (isar[1] - isar[0]) * t), y:my + dy * t, id })) : [{ x:mx + dx * t, y:my + dy * t, id:1 }] });
    await ut('touchStart', 0); for (let t = 1; t <= 10; t++) { await ut('touchMove', t / 10); await vanta(16); } await ut('touchEnd'); await vanta(120);
  };
  const KV = '#kartval canvas';
  const nal = s => s.evaluate(() => Karta.pos(karta.w.v)), skicka = s => s.locator('#narmskicka').tap(), poang = () => tf.evaluate(() => S.scores.join());
  const lagg = (s, lat, lon) => s.evaluate(([a, b]) => { karta.w.v = Karta.kod(a, b); ritaNarm(); }, [lat, lon]);

  console.log('Alla svarar');
  await oppna('Kilimanjaro'); await vanta(300);
  kolla(/Sätt ut din nål på telefonen/i.test(await h.tvText()) && await tv.locator('#karta').count() === 1, 'tv:n visar frågan och kartan'); await h.bild(tv, 'karta-1-tv'); await h.ryms('frågan');
  kolla(!/-3\.07|37\.35|Tanzania/.test(sistaLage + await h.tvText()), 'svaret skickas inte till telefonerna');
  kolla(await G[0].locator('#narmskicka').isDisabled() && !await G[0].locator('#narmtal').isVisible(), 'man måste flytta kartan innan man kan skicka'); await h.bild(G[0], 'karta-2-telefon'); await h.bild(G[2], 'karta-2-liten');
  for (const s of G) kolla(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('narmskicka').getBoundingClientRect().bottom <= innerHeight), 'kartan och knappen ryms på telefonen');
  await G[0].locator(KV).tap(); await vanta(150); kolla(await G[0].evaluate(() => !karta.w.rord), 'ett tryck på kartan flyttar inte nålen');
  const start = await nal(G[0]); await dra(G[0], KV, -80, 0); await tills(() => G[0].locator('#narmskicka').isEnabled(), 'knappen'); const forst = await nal(G[0]);
  kolla(forst.lon - start.lon > 50 && forst.lon - start.lon < 90 && Math.abs(forst.lat - start.lat) < .1, 'nålen sitter i mitten och kartan flyttas under den'); await h.bild(G[0], 'karta-3-dragen');
  await G[0].locator('#kartval button').first().tap(); await G[0].locator('#kartval button').first().tap(); await vanta(150);
  kolla(JSON.stringify(await nal(G[0])) === JSON.stringify(forst), 'zoomen flyttar inte nålen');
  const st1 = await nal(G[1]); await dra(G[1], KV, 0, 0, [20, 130]); const ef = await nal(G[1]);
  kolla(JSON.stringify(st1) === JSON.stringify(ef) && await G[1].evaluate(() => visualViewport.scale === 1), 'två fingrar zoomar kring nålen, utan att zooma sidan');
  await dra(G[1], KV, -80, 0); const inz = await nal(G[1]); kolla(inz.lon > ef.lon && inz.lon - ef.lon < 25, 'inzoomat flyttas nålen kortare'); await h.bild(G[1], 'karta-3-zoom');
  /* Kartan går runt jorden, och de yttersta platserna går att nå. */
  const runt = await G[2].evaluate(() => { const ut = []; for (const [a, b] of [[-41.3, 174.8], [64.5, -165.4], [-55.98, -67.3], [78.2, 15.6]]) { karta.w.v = Karta.kod(a, b); ut.push(karta.w.v === Karta.kod(a, b)); } karta.w.v = Karta.kod(-41.3, 174.8); return ut; });
  await vanta(100); await h.bild(G[2], 'karta-3-nyazeeland'); await dra(G[2], KV, -60, 0); const over = await nal(G[2]);
  kolla(runt.every(Boolean) && over.lon < -100, 'Nya Zeeland, Alaska, Kap Horn och Svalbard går att nå, och kartan fortsätter över datumgränsen'); await h.bild(G[2], 'karta-3-datumgrans');
  await lagg(G[1], -1.29, 36.82); await skicka(G[1]); await tills(async () => /Väntar på Markus och Lisa/.test(await G[1].innerText('#narmtext')), 'Saras nål'); await tills(async () => /Nålen är satt/i.test(await G[1].innerText('#narmmitt')), 'satt');
  kolla(await tf.evaluate(() => Karta.km(Karta.pos(S.open.narm.svar[1]), { lat:-1.29, lon:36.82 })) < 6 && JSON.stringify(await nal(G[0])) === JSON.stringify(forst), 'nålen kommer fram till spelet, och de andras ligger kvar'); await h.bild(G[1], 'karta-4-inne');
  kolla(!sistaLage.includes(String(await tf.evaluate(() => S.open.narm.svar[1]))), 'ingen annan ser den');
  await lagg(G[0], 59.33, 18.07); await lagg(G[2], 28.6, 77.2); await Promise.all([skicka(G[0]), skicka(G[2])]); await h.vy('plan');
  kolla(await poang() === '0,400,0' && await tf.evaluate(() => ans()) === 1, 'närmast får poängen och väljer nästa ruta');
  await vanta(1300); const t = (await h.tvText()).replace(/\s+/g, ' '); kolla(/Närmast: Sara! \+400/i.test(t) && /Kilimanjaro, Tanzania/.test(t) && /\b210 km|\b200 km/.test(t) && (t.match(/ km/g) || []).length === 3, 'tv:n visar platsen och hur långt ifrån alla hamnade'); await h.bild(tv, 'karta-5-resultat'); await h.ryms('resultatet');

  console.log('Tiden tar slut');
  await oppna('Kalmar slott'); await vanta(300); kolla(await tv.locator('#bildc').count() === 1 && /Var i Sverige är bilden tagen/.test(await h.tvText()), 'bilden visas på tv:n'); await h.ryms('bildfrågan'); await h.bild(tv, 'karta-6-bild'); await h.bild(G[0], 'karta-6-telefon', 1200); await h.bild(G[2], 'karta-6-liten');
  for (const s of G) kolla(await s.evaluate(() => { const k = document.getElementById('narmskicka'); return document.documentElement.scrollWidth <= innerWidth && k.getBoundingClientRect().bottom <= innerHeight + 1; }), 'med bild ryms kartan och knappen utan att rulla');
  await lagg(G[0], 57.7, 11.97); const orord = await nal(G[2]); await lagg(G[1], 56.16, 15.59); await skicka(G[1]); await tills(() => tf.evaluate(() => S.open.narm.ord.length === 1), 'Sara');
  await tf.evaluate(() => { T.left = .2; }); const t0 = Date.now() + 200; await tills(async () => /Tiden är ute/.test(await h.tvText()), 'tiden'); await h.vy('plan'); console.log(`  två nålar till kom fram på ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  const l = await tf.evaluate(() => TVRES.narm.map(x => [x.n, x.km, x.t])), av = n => l.find(x => x[0] === n) || []; kolla(l.length === 3 && l[0][0] === 'Sara' && av('Markus')[1] > 200 && av('Lisa')[2] === Karta.kod(orord.lat, orord.lon), 'när tiden är ute skickas nålen där den står, även från den som inte har rört kartan, och resultatet visas av sig själv'); await vanta(1300); await h.bild(tv, 'karta-7-sverige'); await h.ryms('Sverige');

  console.log('Barnen får den tid de behöver');
  await oppna('Stonehenge'); await tf.evaluate(() => { S.barn = [0, 0, 5]; commit(); }); await vanta(300); kolla(/Skicka nålen när du är klar/.test(await G[2].innerText('#narmtext')) && /När tiden är ute/.test(await G[0].innerText('#narmtext')), 'barnets telefon säger inget om tiden');
  kolla(await tf.evaluate(() => T.dur === 20), 'vuxna har 20 sekunder'); await tf.evaluate(() => { T.left = .2; }); await tills(() => tf.evaluate(() => S.open.narm.ord.length === 2), 'de vuxnas nålar'); await vanta(5000);
  kolla(await tf.evaluate(() => S.open && S.open.phase === 'q' && !S.open.ingen && !(2 in S.open.narm.svar)) && /Väntar på de sista/.test(await h.tvText()) && await G[2].locator('#narmskicka').isVisible(), 'när tiden är ute väntar spelet på barnet'); await h.bild(tv, 'karta-7b-vantar'); await h.bild(G[2], 'karta-7b-barn');
  await tf.evaluate(() => { const o = S.open; S.open = JSON.parse(JSON.stringify(o)); commit(); }); await lagg(G[2], 51.2, -1.8); await skicka(G[2]); await h.vy('plan'); kolla(await tf.evaluate(() => TVRES.narm.length === 3 && TVRES.narm[0].n === 'Lisa'), 'och visar resultatet när barnet har skickat, även om spelet har laddats om');
  await oppna('Machu Picchu'); await tf.evaluate(() => { T.left = .2; }); await tills(() => tf.evaluate(() => S.open.narm.ord.length === 2), 'de vuxnas nålar'); await h.tryck('[data-act=narmklar]'); await vanta(450); await h.tryck('[data-act=narmklar]'); await h.vy('plan'); kolla(await tf.evaluate(() => TVRES.narm.length === 2), 'Visa resultatet går att trycka på utan att vänta'); await tf.evaluate(() => { S.barn = [0, 0, 0]; commit(); });

  console.log('Avstånden');
  const txt = l => tf.evaluate(l => Karta.kmTexter(l).map(t => t.replace(/\s/g, ' ')).join(', '), l);
  for (const [l, v] of [[[3.14, 12, 46.66, 412, 5234], '3,1 km, 12,0 km, 46,7 km, 410 km, 5 230 km'], [[412, 408.3, 900], '412 km, 408 km, 900 km'], [[412.2, 411.9], '412,2 km, 411,9 km'], [[7.42, 7.44], '7,42 km, 7,44 km'], [[250, 250], '250 km, 250 km']]) { const r = await txt(l); kolla(r === v, 'avstånden ' + r); }
  await oppna('Pompeji'); await tf.evaluate(() => { narmSvar(0, Karta.kod(48.0, 11)); narmSvar(1, Karta.kod(48.05, 11)); narmSvar(2, Karta.kod(60, 20)); }); await h.vy('plan'); await vanta(1500);
  const par = await tf.evaluate(() => TVRES.narm.map(x => [x.v, x.vann])); kolla(par[0][0] !== par[1][0] && par[0][1] && !par[1][1], `den som vann har ett annat avstånd än tvåan: ${par[0][0]} mot ${par[1][0]}`); kolla((await h.tvText()).includes(par[0][0]), 'tv:n visar det också'); await h.bild(tv, 'karta-7b-nara'); await h.ryms('nära avstånd');

  console.log('Den som saknar telefon');
  await oppna('Pompeji'); await tf.evaluate(() => { KNAPPKOD = 'KN4P'; tvKnapp = true; NARMANDRA = false; render(); }); await h.tryck('[data-act=narmandra]'); await tf.locator('.kartvem button', { hasText:'Lisa' }).click();
  await dra(tf, '[data-kartval="2"] canvas', -40, 20); await tills(() => tf.locator('[data-act=kartsvar]').isEnabled(), 'nålen i spelet'); const mitt = await tf.evaluate(() => KARTVAL.w.v);
  await lagg(G[0], 41.9, 12.5); await skicka(G[0]); await tills(() => tf.evaluate(() => S.open.narm.ord.length === 1), 'Markus'); kolla(await tf.evaluate(v => KARTVAL.w.v === v && KARTVAL.w.el.isConnected, mitt), 'nålen i spelet ligger kvar när någon annan svarar'); await h.bild(tf, 'karta-8-spelet');
  await h.tryck('[data-act=kartsvar]'); await lagg(G[1], 40.75, 14.49); await skicka(G[1]); await h.vy('plan'); kolla(await poang() === '0,400,0' && await tf.evaluate(() => /Prick rätt: Sara/.test(TVRES.rubrik) && TVRES.narm.length === 3), 'och räknas med. Under en mil är prick rätt');

  console.log('Åtta spelare');
  const manga = async (plats, namn, p) => { await tf.evaluate(([plats, namn, p]) => { const r = TVRES; r.id = 'x' + Math.random(); r.karta = { plats, namn }; r.a = namn; const N = ['Alexandra-Maria', 'Bertil', 'Cecilia', 'David', 'Elisabeth', 'Fredrik', 'Gunilla', 'Henrik'];
    r.narm = p.map(([a, b], i) => { const v = Karta.kod(a, b), km = Math.round(Karta.km(Karta.pos(v), { lat:plats[0], lon:plats[1] })); return { n:N[i], i, t:v, km, p:i === 1 ? 500 : 0, vann:i === 1 }; }).sort((a, b) => a.km - b.km); Karta.kmTexter(r.narm.map(x => x.km)).forEach((t, i) => { r.narm[i].v = t; }); r.q = KARTFRAGOR.map(f => f.q).sort((a, b) => b.length - a.length)[0]; r.fakta = KARTFRAGOR.map(f => f.fakta).sort((a, b) => b.length - a.length)[0]; r.rop = ['Markus tar ledningen!', 'Tre rätt i rad!']; render(); }, [plats, namn, p]); await vanta(1500); };
  await manga([48.86, 2.29], 'Eiffeltornet, Paris', [[48.5, 3], [50.8, 4.3], [51.5, -.1], [45.7, 4.8], [52.4, 4.9], [47, 8], [43.3, 5.4], [46.2, 6.1]]); await h.bild(tv, 'karta-9-manga'); await h.ryms('åtta nålar tätt ihop');
  await manga([-36.85, 174.76], 'Auckland, Nya Zeeland', [[-33.9, 151.2], [64, -150], [59.3, 18], [-15, -60], [35, 139], [40, -100], [-30, 25], [1.3, 103.8]]); await h.bild(tv, 'karta-10-varlden'); await h.ryms('åtta nålar runt hela världen');

  console.log('Hela namnet i svaret');
  const w = NARMAST.find(x => /Wales/.test(x[2])); kolla([...w[6]].length === w[3], 'byns namn har ' + w[3] + ' tecken');
  await tf.evaluate(() => { TVRES = null; S.used = S.used.map(() => []); S.spec = S.dbl.map(() => ({ '1-2':'narm' })); const f = NARMFRAGOR.find(x => x.hela); curRound().cats[1].t = f.kat; lsSet('fk-media', NARMFRAGOR.filter(x => x !== f && x.kat === f.kat).map(x => x.id)); render(); }); await h.tryck('#cell-1-2'); await h.vy('fraga');
  await tf.evaluate(() => { narmSvar(0, 50); narmSvar(1, 60); narmSvar(2, 30); }); await h.vy('plan'); await vanta(500); kolla((await h.tvText()).includes(w[6]) && await tv.evaluate(() => { const e = document.querySelector('.helnamn'); return e.getBoundingClientRect().height < parseFloat(getComputedStyle(e).fontSize) * 1.8; }), 'tv:n visar hela namnet på en rad'); await h.bild(tv, 'karta-11-namnet'); await h.ryms('namnet');

  console.log('Utan nät till kartan');
  await tf.evaluate(() => { TVRES = null; }); const s = G[2]; await s.route(/karta\.js/, x => x.abort()); await s.reload(); await oppna2(); 
  async function oppna2(){ await tf.evaluate(() => { S.used = S.used.map(() => []); S.spec = S.dbl.map(() => ({ '0-3':'karta' })); const f = KARTFRAGOR.find(x => x.a.startsWith('Marrakech')); curRound().cats[0].t = f.kat; lsSet('fk-media', []); render(); }); await h.tryck('#cell-0-3'); await h.vy('fraga'); }
  await tills(() => s.locator('#narmskicka').isVisible(), 'knappen'); kolla(await s.locator('#narmskicka').isDisabled(), 'går kartan inte att hämta väntar telefonen'); await s.unroute(/karta\.js/); await s.locator('#kartval canvas').waitFor({ timeout:9000 }); kolla(true, 'och hämtar den när nätet är tillbaka');
  await h.klar();
});
