/* Kartnålen: hur lång tid tar det från att tiden är ute, eller sista nålen skickas, till att resultatet syns på telefonerna?
   Med minidatorns server bakom ett nät med 40 ms åt varje håll, dels som den är nu, dels som före 1.2.0 (utan hela tal).
     node tv/test/nalfart.js */
const { starta, kor, kolla, tills, vanta, hamta } = require('./hjalp.js');
const cp = require('child_process'), fs = require('fs'), net = require('net'), path = require('path'), os = require('os');
const SRV = path.resolve(__dirname, '../../farg/server'), LAT = 40, ORTER = [[59, 18], [-34, 18], [14.7, -17.4], [40, -74]];
const ror = (till, port) => new Promise(j => { const s = net.createServer(a => { const b = net.connect(till, '127.0.0.1'); for (const [x, y] of [[a, b], [b, a]]) { x.setNoDelay(true); x.on('data', d => setTimeout(() => y.destroyed || y.write(d), LAT)); x.on('close', () => setTimeout(() => y.destroy(), LAT)); x.on('error', () => {}); } }).listen(port, '127.0.0.1', () => j(s)); });

kor(async () => {
  const h = await starta({ koppla:false }), { b, tf, tryck } = h, stopp = []; h.stopp = () => stopp.forEach(f => f()); process.on('exit', h.stopp);
  for (const [namn, port, gammal, maxSlut, maxSist] of [['servern 1.2.0', 8831, false, 1500, 1000], ['servern före 1.2.0', 8841, true, 11000, 3500]]) {
    console.log(namn); const mapp = fs.mkdtempSync(path.join(os.tmpdir(), 'fkn-')); fs.writeFileSync(path.join(mapp, 'nyckel'), 'provnyckel');
    for (const f of ['skrivut.py', 'knapprum.py']) { let t = fs.readFileSync(path.join(SRV, f), 'utf8'); if (gammal) t = t.replace(/, 'varde': 1/g, ''); fs.writeFileSync(path.join(mapp, f), t); }
    const srv = cp.spawn('python3', ['-I', '-B', path.join(mapp, 'skrivut.py')], { env:Object.assign({}, process.env, { FARG_PORT:String(port), FARG_URSPRUNG:new URL(h.bas).origin }), stdio:['ignore', 'ignore', 'inherit'] }), p = await ror(port, port + 1); stopp.push(() => { srv.kill(); p.close(); });
    await tills(async () => { try { return (await hamta(port, '/knapp/tid')).status === 200; } catch(e) { return false; } }, 'servern');
    await tf.evaluate(p => { natStopp(); NATK = { bas:`http://127.0.0.1:${p}`, nyckel:'provnyckel' }; S = fresh(['Markus', 'Anna', 'Lisa', 'Olle'], 2); S.variant = 'snabb'; S.dbl = S.dbl.map(() => []); S.klipprutor = S.dbl.map(() => []); S.spec = S.dbl.map(() => ({ '0-0':'karta', '1-0':'karta', '2-0':'karta' })); render(); }, port + 1);
    await h.utanFoton(); await tryck('[data-act=start]'); await tills(() => tf.evaluate(() => NAT.st === 'ok'), 'rummet');
    await tf.evaluate(() => { curRound().cats.forEach((c, i) => { c.t = [...new Set(KARTFRAGOR.map(f => f.kat))][i]; }); S.spec = S.dbl.map(() => ({ '0-0':'karta', '1-0':'karta', '2-0':'karta' })); render(); });
    const adr = await tf.evaluate(() => `${NATSIDA}#${NATK.bas.replace(/^https?:\/\//, '')}/${NATK.rum}`), G = await Promise.all(ORTER.map(async (_, i) => { const s = await (await b.newContext({ viewport:{ width:360, height:640 }, isMobile:true, hasTouch:true, serviceWorkers:'block' })).newPage(); s.on('pageerror', e => h.fel.push('telefon ' + i + ': ' + e.message)); await s.goto(adr); await s.locator('.namn button').nth(i).tap(); return s; }));
    await tills(() => tf.evaluate(() => NAT.med.length === 4), 'alla kopplade');
    const fraga = async cell => { await tryck('#cell-' + cell); await Promise.all(G.map(s => s.locator('#kartval canvas').waitFor())); await vanta(400);
      await Promise.all(G.map((s, i) => s.evaluate(([a, b]) => { karta.w.v = Karta.kod(a, b); ritaNarm(); window.syns = 0; new MutationObserver(() => { if (!window.syns && document.querySelector('.kartres')) window.syns = Date.now(); }).observe(document.body, { childList:true, subtree:true }); }, ORTER[i]))); };
    const klart = async t0 => { await tills(() => tf.evaluate(() => S.open && S.open.ingen), 'resultatet', 45000); await Promise.all(G.map(s => tills(() => s.evaluate(() => window.syns), 'på telefonen'))); return Math.max(...await Promise.all(G.map(s => s.evaluate(() => window.syns)))) - t0; };
    const ratt = () => tf.evaluate(o => { const v = S.open.narm.svar; return o.every(([a, b], i) => v[i] === Karta.kod(a, b)); }, ORTER);

    await fraga('0-0');
    if (!gammal) kolla(await G[0].evaluate(async () => { const p = (s, nyckel, v) => Nat.hamta(`${BAS}/knapp/tryck?rum=${RUM}&s=${s}&nyckel=${nyckel}&v=${v}`, { method:'POST' }).then(r => r.ok); return !await p(0, 'fel', 5) && !await p(9, lage.fran, 5) && !await p(0, lage.fran, 2 ** 25) && !await p(0, lage.fran, -1); }), 'servern nekar fel nyckel, plats och tal');
    await tf.evaluate(() => { T.left = .01; }); let ms = await klart(Date.now());
    kolla(ms < maxSlut && await ratt(), `tiden ute, fyra nålar kvar: resultatet syns efter ${(ms / 1000).toFixed(1)} s, med rätt platser`); await tryck('[data-act=stang]');
    await fraga('1-0'); await Promise.all(G.slice(0, 3).map(s => s.evaluate(() => { karta.w.rord = true; $('narmskicka').disabled = false; $('narmskicka').click(); }))); await tills(() => tf.evaluate(() => S.open.narm.ord.length === 3), 'tre svar', 20000); await vanta(300);
    const t0 = Date.now(); await G[3].evaluate(() => { karta.w.rord = true; $('narmskicka').disabled = false; $('narmskicka').click(); }); ms = await klart(t0);
    kolla(ms < maxSist && await ratt(), `sista nålen: resultatet syns efter ${(ms / 1000).toFixed(1)} s`); await tryck('[data-act=stang]');
    /* En telefon som inte svarar får inte stoppa de andra. */
    await fraga('2-0'); await G[1].route('**/knapp/tryck**', r => r.abort()); await tf.evaluate(() => { T.left = .01; }); ms = await klart(Date.now());
    kolla(await tf.evaluate(() => S.open.narm.ord.length === 3) && ms < (gammal ? 15000 : 5000), `en telefon svarar inte: resultatet syns ändå efter ${(ms / 1000).toFixed(1)} s`);
    for (const s of G) await s.close(); await tf.evaluate(() => { S.open = null; commit(); });
  }
  await h.klar();
});
