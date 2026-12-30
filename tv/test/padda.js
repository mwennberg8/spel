/* Snabbast på knappen utan tv: en padda styr, tre telefoner skannar QR-koden. Med den riktiga
   servern (farg/server) och en låtsas-Homey som lämnar ut adressen till den.
   Servern startas med -I, precis som av cron på minidatorn.
     node tv/test/padda.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta, assert, hamta } = require('./hjalp.js');
const cp = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const PORT = 8793, SRV = path.resolve(__dirname, '../../farg/server');

kor(async () => {
  const h = await starta({ koppla:false }), { b, tf, tryck, bild } = h, origin = new URL(h.bas).origin;
  const mapp = fs.mkdtempSync(path.join(os.tmpdir(), 'fkp-')); let srv = null;
  for (const f of ['skrivut.py', 'knapprum.py']) fs.copyFileSync(path.join(SRV, f), path.join(mapp, f));
  fs.writeFileSync(path.join(mapp, 'nyckel'), 'provnyckel');
  const startaServer = async () => { srv = cp.spawn('python3', ['-I', '-B', path.join(mapp, 'skrivut.py')], { env:Object.assign({}, process.env, { FARG_PORT:String(PORT), FARG_URSPRUNG:origin, PYTHONDONTWRITEBYTECODE:'1' }), stdio:['ignore', 'ignore', 'inherit'] });
    await tills(async () => { try { return (await hamta(PORT, '/knapp/tid')).status === 200; } catch(e) { return false; } }, 'servern'); };
  h.stopp = () => srv && srv.kill(); process.on('exit', h.stopp);
  await startaServer();

  console.log('Servern');
  const rum = 'abcdefgh23', vard = 'A'.repeat(28), post = (vag, kropp = '', headers = {}) => new Promise((j, n) => { const r = require('http').request({ host:'127.0.0.1', port:PORT, path:vag, method:'POST', headers:{ ...headers, 'Content-Length':Buffer.byteLength(kropp) } }, s => { s.resume(); j(s.statusCode); }); r.on('error', n); r.end(kropp); });
  kolla(await post('/knapp/rum', JSON.stringify({ rum, vard })) === 401, 'utan nyckel går det inte att skapa rum');
  kolla(await post('/knapp/rum', JSON.stringify({ rum, vard }), { Authorization:'Bearer provnyckel' }) === 200 && await post('/knapp/rum', JSON.stringify({ rum, vard:'B'.repeat(28) }), { Authorization:'Bearer provnyckel' }) === 409, 'rummet skapas en gång');
  kolla(await post(`/knapp/lage?rum=${rum}&vard=fel`, '{}') === 404 && (await hamta(PORT, `/knapp/fjarr?rum=${rum}&efter=-1`)).status === 404, 'telefonerna kan inte styra spelet');
  kolla(await post(`/knapp/lage?rum=${rum}&vard=${vard}`, 'x'.repeat(17000)) === 413 && await post(`/knapp/lage?rum=${rum}&vard=${vard}`, '[1') === 400, 'för stort och trasigt läge nekas');
  kolla(await post('/ut') === 401 && (await hamta(PORT, '/halsa')).status === 401, 'utskrifterna kräver nyckeln som förut');

  console.log('Paddan');
  await tf.setViewportSize({ width:1000, height:700 });
  await tryck('[data-act=variant][data-v=snabb]');
  await tills(async () => /Anslut Homey/.test(await tf.innerText('#main')), 'förklaringen utan Homey'); kolla(true, 'utan Homey står det vad som saknas');
  await tf.route('**/api/manager/logic/variable/', r => r.fulfill({ json:{ a:{ name:'farg_utskrift_url', value:`http://127.0.0.1:${PORT}` }, b:{ name:'farg_utskrift_nyckel', value:'provnyckel' } } }));
  await tf.route('**/api/app/**', r => r.fulfill({ status:404 }));
  await tf.evaluate(() => { localStorage.setItem('homeycred_v1', JSON.stringify({ token:'t', homeyId:'x' })); });
  await tryck('[data-act=natigen]');
  await tf.waitForSelector('.natqr svg');
  while (await tf.locator('[data-act=pbort]').count() > 3) await tf.locator('[data-act=pbort]').last().click();
  await tf.fill('#p0', 'Markus'); await tf.fill('#p1', 'Anna <b>'); await tf.fill('#p2', 'Lisa');
  const adr = await tf.evaluate(() => { let x = ''; const q = qrcode; window.qrcode = (...a) => { const o = q(...a), d = o.addData; o.addData = t => { x = t; return d.call(o, t); }; return o; }; natHTML(); window.qrcode = q; return x; });
  kolla(new RegExp(`^${h.bas}knapp\\.html#127\\.0\\.0\\.1:${PORT}/[a-z0-9]{10}$`).test(adr) && !adr.includes(await tf.evaluate(() => NATK.vard)), 'QR-koden leder till knappsidan, utan paddans hemliga kod');

  for (const w of [320, 360, 412, 700, 1000]) { await tf.setViewportSize({ width:w, height:800 }); await vanta(80);
    const m = await tf.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), a = r('.natruta'), q = r('.natqr'), t = r('.nattext'); return { under:t.top >= q.bottom, mitt:Math.abs((q.left + q.right) - (a.left + a.right)) < 3, kvadrat:Math.abs(q.width - q.height) < 1.5, bred:q.width, inne:q.left >= a.left && t.right <= a.right }; });
    kolla((m.under ? m.mitt : w > 600) && m.kvadrat && m.inne && m.bred >= 200, `QR-koden ligger ${m.under ? 'i mitten' : 'bredvid texten'} på ${w} px`);
    if (w === 412) { await tf.evaluate(() => document.querySelector('.natruta').scrollIntoView({ block:'center' })); await bild(tf, 'padda-qr-telefon'); } }
  await tf.setViewportSize({ width:1000, height:700 });

  console.log('Telefonerna');
  const G = [], text = s => s.innerText('main'), kn = s => s.innerText('#knapp');
  for (const i of [0, 1, 2]) {
    const s = await (await b.newContext({ viewport:{ width:360, height:i === 2 ? 560 : 720 }, deviceScaleFactor:2, isMobile:true, hasTouch:true, serviceWorkers:'block' })).newPage();
    s.setDefaultTimeout(5000); s.on('pageerror', e => h.fel.push('spelare ' + i + ': ' + e.message)); G.push(s);
  }
  await Promise.all(G.map(s => s.goto(adr)));
  await Promise.all(G.map((s, i) => s.locator('.namn button').nth(i).click()));
  kolla((await G[1].innerText('#byt')).includes('Anna <b>'), 'namnet visas som det är skrivet');
  await tills(() => tf.locator('.natmed .med').count().then(n => n === 3), 'alla kopplade').catch(async e => { console.log(await tf.evaluate(() => JSON.stringify([NAT, natVarv])), await Promise.all(G.map(s => s.evaluate(() => JSON.stringify([jag, kontakt, nr, varv]))))); throw e; }); kolla(true, 'paddan ser att alla är med'); await bild(tf, 'padda-1-start'); await bild(G[0], 'padda-2-vantar');
  await h.utanFoton(); await tryck('[data-act=start]');
  await tills(async () => /väljer fråga/i.test(await text(G[0])), 'spelplanen');

  console.log('Frågan');
  await tf.evaluate(() => { dubbelskydd = 0; S.dbl = S.dbl.map(() => ['5-4', '4-4']); S.spec = S.dbl.map(() => ({ '1-0':'bild', '2-0':'sno' })); render(); });
  await tryck('#cell-0-0');
  const [q, a] = await tf.evaluate(() => fragaI(S.open));
  await Promise.all(G.map(s => tills(async () => (await text(s)).includes(q) && await kn(s) === 'Tryck!', 'frågan och knappen'))); kolla(true, 'alla ser frågan och får knappen');
  const natlage = () => tf.evaluate(() => JSON.stringify(natLageData())); kolla(!('res' in JSON.parse(await natlage())), 'svaret skickas inte ut'); await bild(G[0], 'padda-3-fraga'); await bild(G[2], 'padda-3-liten'); await bild(tf, 'padda-3-paddan');
  kolla(await tf.locator('.knapprad').count() === 0, 'inga namn på paddan när alla har en knapp');
  /* Markus har långsamt nät men trycker först. */
  await G[0].route('**/knapp/tryck?**', async r => { await vanta(170); await r.continue(); });
  await G[0].locator('#knapp').dispatchEvent('pointerdown'); await vanta(50); await G[1].locator('#knapp').dispatchEvent('pointerdown');
  await tills(() => tf.evaluate(() => S.open.snabb != null), 'första trycket'); assert.equal(await tf.evaluate(() => S.open.snabb), 0); kolla(true, 'den som tryckte först vinner även med långsamt nät');
  await tills(async () => await kn(G[0]) === 'Du var först!' && await kn(G[1]) === 'Du är 2:a' && /Markus var först/.test(await text(G[2])), 'alla ser vem som var först'); await bild(G[0], 'padda-4-forst'); await bild(G[1], 'padda-4-vanta');
  kolla(/svarar högt/.test(await tf.innerText('#modal')) && !await tf.locator('[data-act=dres]').count(), 'Markus dömer på sin telefon, inte på paddan'); await bild(tf, 'padda-4-paddan');
  await vanta(650); await h.dubbel(G[0]); await G[0].locator('#fel').waitFor(); kolla((await text(G[0])).includes(a), 'svaret syns på hans telefon');
  await vanta(300); kolla(!(await text(G[1])).includes(a) && !(await text(G[2])).includes(a) && !(await tf.innerText('#modal')).includes(a), 'men inte på de andras och inte på paddan'); await bild(G[0], 'padda-4-svaret');
  await vanta(650); await G[0].locator('#fel').click(); await tills(async () => await kn(G[0]) === 'Spärrad' && await kn(G[1]) === 'Din tur!', 'nästa i kön'); kolla(true, 'fel svar ger turen till den som tryckte näst snabbast');
  await G[1].locator('#visa').waitFor(); await vanta(650); await h.dubbel(G[1]); await G[1].locator('#fel').waitFor(); await vanta(650); await G[1].locator('#fel').click();
  await tills(async () => await kn(G[1]) === 'Spärrad' && await kn(G[2]) === 'Tryck!', 'öppnas igen'); kolla(await tf.evaluate(() => S.open.sparr.join() === '0,1'), 'är kön tom tänds knapparna igen för de andra');
  await tryck('#modal [data-act=undo]'); await tryck('#modal [data-act=undo]'); await tf.evaluate(() => { nollaTryck(S.open); S.open.snabb = 0; commit(); }); await tills(async () => await kn(G[0]) === 'Du var först!', 'från början');
  await h.visaSvar(); kolla((await tf.innerText('#modal')).includes(a), 'paddan visar svaret'); await vanta(300); kolla(!('res' in JSON.parse(await natlage())), 'men telefonerna får det inte');
  await tryck('[data-act=dres][data-v="0"]');
  await tills(async () => await kn(G[0]) === 'Spärrad' && await kn(G[1]) === 'Tryck!' && await kn(G[2]) === 'Tryck!', 'knapparna öppnas igen'); kolla(!(await tf.locator('.svar,.answer').count()) && await tf.evaluate(() => S.open.phase) === 'q', 'fel svar spärrar en och öppnar för de andra, och svaret döljs');
  await G[2].locator('#knapp').dispatchEvent('pointerdown'); await tills(() => tf.evaluate(() => S.open.snabb === 2), 'Lisa');
  await h.visaSvar(); await tryck('[data-act=dres][data-v="1"]');
  await Promise.all(G.map(s => tills(async () => (await text(s)).includes(a), 'svaret på telefonen'))); kolla(/Lisa/.test(await text(G[0])) && await tf.evaluate(() => S.scores[2]) === 100, 'svaret och vem som fick poängen visas efteråt'); await bild(G[0], 'padda-5-svar');
  kolla(/Din tur att välja/i.test(await text(G[2])), 'den som hade rätt får veta att det är dags att välja');

  console.log('Bildfråga');
  await tryck('#cell-1-0');
  await Promise.all(G.map(s => tills(() => s.evaluate(() => { const c = document.getElementById('bildc'); return !!c && c.width > 100; }), 'bilden på telefonen'))); kolla(true, 'bilden visas på telefonerna'); await bild(G[0], 'padda-6-bild'); await bild(G[2], 'padda-6-bild-liten');
  const p0 = parseInt(await G[1].innerText('.poang')); await tf.evaluate(() => { T.left = 12; natSkicka(); }); await tills(async () => parseInt(await G[1].innerText('.poang')) < p0 - 20, 'poängen sjunker');
  await tills(async () => await kn(G[1]) === 'Tryck!', 'knappen'); await G[1].locator('#knapp').dispatchEvent('pointerdown'); await tills(() => tf.evaluate(() => S.open.snabb === 1), 'Anna');
  await tills(async () => parseInt(await G[2].innerText('.poang')) === await tf.evaluate(() => S.open.bild.poang), 'samma poäng'); kolla(true, 'bilden stannar på samma poäng överallt');
  const foto = await tf.evaluate(() => S.open.bild.foto + ', ' + (S.open.bild.lic || 'CC BY 2.0'));      /* bilden slumpas och har sin egen licens */
  await h.visaSvar(); await tryck('[data-act=dres][data-v="1"]'); await tills(async () => (await text(G[0])).includes(foto), 'fotografen ' + foto); kolla(true, 'fotografen visas med svaret'); await bild(G[0], 'padda-7-bildsvar');
  await tryck('#cell-2-0'); await tills(async () => /Överraskning/.test(await text(G[0])), 'överraskningen'); await tryck('[data-act=over]'); await tryck('[data-act=dblgo]');
  await tills(async () => await kn(G[0]) === 'Tryck!', 'frågan efter överraskningen');

  console.log('Närmast vinner');
  await tf.evaluate(() => { S.scores = [0, 0, 0]; S.open = null; S.used[S.round].push('2-0'); curRound().cats[5].t = 'Världen'; S.spec[S.round] = { '5-0':'narm' }; const f = NARMFRAGOR.find(x => /ekvatorn/.test(x.q)); lsSet('fk-media', NARMFRAGOR.filter(x => x !== f && x.kat === f.kat).map(x => x.id)); commit(); });
  await tryck('#cell-5-0'); await Promise.all(G.map(s => s.locator('#narmtal').waitFor())); kolla(await G[0].evaluate(() => lage.spelare.length === 3) && !await tf.locator('#modal input').count(), 'alla skriver på sin telefon, och paddan visar inga fält');
  kolla(!/\b4008\b/.test(await natlage()), 'svaret skickas inte ut'); await bild(G[0], 'padda-10-narmast'); await bild(tf, 'padda-10-paddan');
  const t0 = Date.now(); await Promise.all(G.map(async (s, i) => { await s.fill('#narmtal', ['4500', '77', '3900'][i]); await s.click('#narmskicka'); }));
  await tills(() => tf.evaluate(() => S.open && S.open.ingen), 'resultatet', 30000); console.log('  tre svar framme på', ((Date.now() - t0) / 1000).toFixed(1), 's');
  kolla(await tf.evaluate(() => S.scores.join() === '0,0,' + val(0)) && /Närmast: Lisa/.test(await tf.innerText('#modal')), 'närmast får poängen, och paddan visar resultatet');
  await Promise.all(G.map(s => tills(async () => /Närmast: Lisa/.test(await text(s)) && /4.500 mil/.test(await text(s)), 'resultatet på telefonen'))); kolla(true, 'telefonerna visar allas svar'); await bild(G[2], 'padda-11-narmast-liten');
  await tryck('[data-act=stang]'); kolla(await tf.evaluate(() => ans()) === 2, 'Lisa väljer nästa ruta');
  await tf.evaluate(() => { S.scores = [0, 0, 0]; S.used[S.round] = S.used[S.round].filter(x => x !== '5-1'); S.spec[S.round] = { '5-1':'ar' }; const f = ARFRAGOR.find(x => /Eiffeltornet/.test(x.q)); lsSet('fk-media', ARFRAGOR.filter(x => x !== f && x.kat === f.kat).map(x => x.id)); pool().filter(x => x.kat === f.kat && arFraga(x)).forEach(x => D.spelade.add(x.id)); commit(); });
  await tryck('#cell-5-1'); await Promise.all(G.map(s => s.locator('#arlinje').waitFor())); await G[1].locator('#arlinje').fill('1850'); await bild(G[1], 'padda-12-ar'); await bild(G[2], 'padda-12-ar-liten');
  kolla(!/1889/.test(await natlage()) && (await Promise.all(G.map(s => s.evaluate(() => document.documentElement.scrollWidth <= innerWidth)))).every(Boolean), 'Vilket år: tidslinjen kommer på telefonerna, utan svaret');
  await Promise.all(G.map(async (s, i) => { await s.locator('#arlinje').fill(['1900', '1850', '1888'][i]); await s.click('#narmskicka'); }));
  await tills(() => tf.evaluate(() => S.open && S.open.ingen), 'resultatet', 30000); await Promise.all(G.map(s => tills(async () => /Närmast: Lisa/.test(await text(s)) && /1889/.test(await text(s)), 'året på telefonen')));
  kolla(await tf.evaluate(() => S.scores.join() === '0,0,' + val(1)), 'och närmast får poängen'); await tryck('[data-act=stang]');
  await tf.evaluate(() => { S.scores = [0, 0, 0]; S.used[S.round] = S.used[S.round].filter(x => x !== '5-1'); S.spec[S.round] = { '5-1':'karta' }; const f = KARTFRAGOR.find(x => x.a.startsWith('Timbuktu')); curRound().cats[5].t = f.kat; lsSet('fk-media', KARTFRAGOR.filter(x => x !== f && x.kat === f.kat).map(x => x.id)); commit(); });
  await tryck('#cell-5-1'); await Promise.all(G.map(s => s.locator('#kartval canvas').waitFor())); kolla(!/16\.77|Mali/.test(await natlage()) && !await tf.locator('#modal [data-kartval]').count(), 'Kartnålen: kartan kommer på telefonerna, utan svaret, och inte på paddan');
  for (const s of G) { const b = await s.locator('#kartval canvas').boundingBox(); await s.touchscreen.tap(b.x + b.width * .5, b.y + b.height * .5); await tills(() => s.locator('#narmskicka').isEnabled(), 'nålen'); }
  await Promise.all(G.map(async (s, i) => { await s.evaluate(([a, b]) => { karta.w.v = Karta.kod(a, b); ritaNarm(); }, [[59, 18], [-34, 18], [14.7, -17.4]][i]); await s.click('#narmskicka'); }));
  await tills(() => tf.evaluate(() => S.open && S.open.ingen), 'resultatet', 30000); await Promise.all(G.map(s => tills(async () => /Närmast: Lisa/.test(await text(s)) && /Timbuktu/.test(await text(s)) && await s.locator('.kartres canvas').count() === 1, 'kartan på telefonen')));
  kolla(await tf.evaluate(() => S.scores.join() === '0,0,' + val(1)) && await tf.locator('#modal .kartres canvas').count() === 1 && /1.570 km|1.580 km|1.560 km/.test(await tf.innerText('#modal')), 'paddan och telefonerna visar kartan med allas nålar'); await bild(tf, 'padda-14-karta', 900); await bild(G[2], 'padda-14-telefon', 900); await tryck('[data-act=stang]');
  await tf.evaluate(() => { S.open = null; S.scores = [0, 0, 0]; S.spec[S.round] = {}; commit(); }); await tryck('#cell-4-1'); await tills(async () => await kn(G[0]) === 'Tryck!', 'knappen igen');

  console.log('Någon saknar telefon, och ingen vet');
  await G[1].click('#byt'); await tills(() => tf.locator('.knapprad [data-act=knapp]').count().then(n => n === 1), 'namnet på paddan'); kolla(/Anna/.test(await tf.innerText('.knapprad')), 'bara den som saknar telefon står på paddan'); await bild(tf, 'padda-8-saknar');
  await tryck('.knapprad [data-act=knapp]'); await tills(() => tf.evaluate(() => S.open.snabb === 1), 'tryck åt Anna'); await h.visaSvar(); await tryck('[data-act=dres][data-v="0"]');
  await tryck('[data-act=ingen]'); await vanta(450); await tryck('[data-act=ingen]'); await tills(async () => /Ingen fick poängen/.test(await text(G[0])), 'svaret när ingen vet'); kolla(true, 'svaret visas när ingen vet'); await tryck('[data-act=stang]');

  console.log('Ny omgång');
  await tf.evaluate(() => { window.fore = [S.round, S.used[S.round].slice()]; S.used[S.round] = Array.from({ length:30 }, (_, i) => (i % 6) + '-' + Math.floor(i / 6)); render(); });
  if (!await tf.evaluate(() => sistaRundan())) {
    await tryck('main [data-act=next]'); await Promise.all([G[0], G[2]].map(s => tills(async () => /ny omgång|sista omgången/.test(await text(s)) && /Omgång 2 av/.test(await text(s)), 'omgången på telefonen')));
    kolla(true, 'telefonerna säger vilken omgång som börjar'); await bild(G[0], 'padda-13-omgang');
  } else throw new Error('testet behöver minst två omgångar');
  await tf.evaluate(() => { S.round = window.fore[0]; S.used[S.round] = window.fore[1]; NATRES = null; commit(); });

  console.log('Avbrott');
  srv.kill(); await vanta(300); await startaServer(); await tryck('#cell-3-0');
  await tills(async () => await kn(G[0]) === 'Tryck!' && await kn(G[2]) === 'Tryck!', 'återanslutning', 15000); kolla(true, 'servern kan startas om mitt i spelet');
  await tf.reload(); await tf.waitForSelector('.qcard'); kolla((await tf.evaluate(() => NATK.rum)) === adr.slice(-10), 'laddas paddan om är det samma rum');

  console.log('Får plats');
  for (const s of G.concat(tf)) kolla(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'ingen sidledsrullning');
  await tills(() => tf.evaluate(() => natLage()), 'paddan ansluten igen'); await tf.setViewportSize({ width:360, height:780 }); await tf.evaluate(() => { S.open = null; KNAPPQR = true; render(); }); await tf.waitForSelector('.natqr svg'); kolla(await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'QR-koden får plats även på en telefon'); await bild(tf, 'padda-9-telefon');

  console.log('Turas om');
  await tf.evaluate(() => { S.variant = 'tur'; S.spec = S.dbl.map(() => ({ '4-0':'bild' })); render(); }); await tryck('#cell-4-0'); kolla(await tf.evaluate(() => !S.open.bild && NAT.st === 'av'), 'inga bildfrågor och inga knappar när ni turas om');
  await h.klar();
});
