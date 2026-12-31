/* Den som står på tur väljer ruta på sin egen telefon: via tv-appens riktiga server och via servern på minidatorn.
     node tv/test/valjruta.js [mapp för skärmbilder] */
const hjalp = require('./hjalp.js'), { starta, kor, kolla, tills, vanta } = hjalp;
const cp = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const TVPORT = 8811, NATPORT = 8812, SRV = path.resolve(__dirname, '../../farg/server');

kor(async () => {
  let slut = false, srv = null;
  const server = await hjalp.tvServer(TVPORT);
  const h = await starta({ fore: async h => {
    await h.tv.exposeFunction('tillKnappar', (n, j) => server.skriv(`KNAPPAR ${n} ${j}`));
    await h.tv.addInitScript(p => { Object.assign(window.TvApp, { info:() => JSON.stringify({ ip:'127.0.0.1', port:p, kod:'K7PD', knappkod:'KN4P' }), knappar:(n, j) => window.tillKnappar(n, j), knappsida(){}, kopplade:() => '[0,1,2]' }); }, TVPORT);
  } });
  h.stopp = () => { slut = true; server.stopp(); if (srv) srv.kill(); }; process.on('exit', h.stopp);
  const { tf, b, tryck, bild } = h, ORIGIN = { headers:{ Origin:'https://mwennberg8.github.io' } };
  (async () => { let n = -1; while (!slut) { try { const r = JSON.parse((await hjalp.hamta(TVPORT, `/fjarr?k=K7PD&efter=${n}`, ORIGIN)).t); if (n >= 0) for (const t of r.tryck) await tf.evaluate(x => tvTryck(x), t); n = r.n; } catch(e) { await vanta(100); } } })();
  const telefoner = async adr => { const G = []; for (const i of [0, 1, 2]) {
    const s = await (await b.newContext({ viewport:{ width:360, height:i === 2 ? 560 : 720 }, deviceScaleFactor:2, isMobile:true, hasTouch:true, serviceWorkers:'block' })).newPage();
    s.setDefaultTimeout(5000); s.on('pageerror', e => h.fel.push('telefon ' + i + ': ' + e.message)); await s.goto(adr); await s.locator('.namn button').nth(i).tap(); G.push(s); } return G; };
  const spel = () => tf.evaluate(() => { S = fresh(['Markus', 'Anna', 'Lisa'], 2); S.variant = 'snabb'; S.dbl = S.dbl.map(() => []); S.spec = S.dbl.map(() => ({})); S.klipprutor = S.dbl.map(() => []); FRAGEFOTO.clear(); render(); });
  const ruta = (s, c, r) => s.locator('#val > div').nth(c).locator('button').nth(r), syns = s => s.locator('#val').isVisible();

  const omgang = async (G, namn) => {
    console.log(namn); await tf.evaluate(() => { S.turn = 0; commit(); });      /* den första lottas */
    await tills(() => syns(G[1]), 'listan hos Anna'); await vanta(700); kolla(!await syns(G[0]) && !await syns(G[2]) && !await G[1].locator('#knapp').isVisible(), 'bara den som står på tur får rutorna');
    kolla(!/Tryck!|Spärrad/.test(await G[0].innerText('main') + await G[2].innerText('main')) && /Anna väljer/.test(await G[0].innerText('main')), 'de andra ser vem som väljer');
    const kat = await tf.evaluate(() => curRound().cats.map(c => c.t)); kolla((await G[1].locator('#val b').allInnerTexts()).join() === kat.join(), 'alla sex kategorier'); await bild(G[1], namn + '-1');
    const rull = await G[1].evaluate(() => ({ bred:document.documentElement.scrollWidth - innerWidth, val:document.getElementById('val').getBoundingClientRect().bottom - innerHeight })); kolla(rull.bred <= 0 && rull.val <= 0, 'alla rutor syns utan att rulla ' + JSON.stringify(rull));
    await ruta(G[1], 5, 4).tap(); await tills(() => tf.evaluate(() => S.open && S.open.c === 5 && S.open.r === 4), 'rutan'); kolla(true, 'sista rutan öppnas (' + namn + ')');
    await tills(async () => !await syns(G[1]) && /Tryck!/.test(await G[1].innerText('main')), 'frågan'); kolla(true, 'och telefonen byter till knappen');
    /* Lisa svarar rätt och väljer nästa. */
    await vanta(400); await G[2].locator('#knapp').dispatchEvent('pointerdown'); await tills(() => tf.evaluate(() => S.open.snabb === 2), 'Lisa');
    await G[2].locator('#visa').waitFor(); await vanta(700); await h.dubbel(G[2]); await G[2].locator('#ratt').waitFor(); await vanta(700); await G[2].locator('#ratt').tap();
    await tills(() => syns(G[2]), 'listan hos Lisa'); kolla(!await syns(G[1]), 'den som hade rätt väljer nästa'); await vanta(700);
    kolla(await ruta(G[2], 5, 4).isDisabled() && await ruta(G[2], 5, 3).isEnabled(), 'den tagna rutan går inte att välja'); await bild(G[2], namn + '-2-liten');
    const liten = await G[2].evaluate(() => document.getElementById('val').getBoundingClientRect().bottom - innerHeight); kolla(liten <= 0, 'ryms på en liten telefon ' + Math.round(liten));
    /* Ett tryck som blir ensamt glöms, och rutan går att välja efteråt. */
    await tf.evaluate(() => valSteg(3)); await ruta(G[2], 0, 1).tap(); await vanta(1500); kolla(await tf.evaluate(() => !S.open), 'ett halvt val öppnar aldrig fel ruta');
    await tills(() => tf.evaluate(() => S.open && S.open.c === 0 && S.open.r === 1), 'rätt ruta', 9000); kolla(true, 'och sedan öppnas den rätta');
    /* Är alla rutor i en kategori tagna syns den inte. */
    await tf.evaluate(() => { S.open = null; S.used[0] = [0,1,2,3,4].map(r => '1-' + r); commit(); }); await tills(async () => (await G[2].locator('#val b:visible').count()) === 5, 'fem kategorier'); kolla(true, 'en färdig kategori försvinner');
    await tf.evaluate(() => { SPELVAL = { namn:'', alder:0 }; render(); }); await tills(async () => !await syns(G[2]), 'dold'); await tf.evaluate(() => { SPELVAL = null; render(); }); await tills(() => syns(G[2]), 'åter'); kolla(true, 'inget går att välja medan spelarna ändras');
    await tryck('#cell-3-2'); await tills(async () => !await syns(G[2]), 'öppnad på spelet'); kolla(await tf.evaluate(() => S.open.c === 3), 'det går fortfarande att välja på spelet');
  };

  await spel(); await tryck('[data-act=start]'); await h.vy('plan'); let G = await telefoner(`http://127.0.0.1:${TVPORT}/?k=KN4P`); await omgang(G, 'Med tv'); for (const s of G) await s.close();

  const mapp = fs.mkdtempSync(path.join(os.tmpdir(), 'fkv-')); for (const f of ['skrivut.py', 'knapprum.py']) fs.copyFileSync(path.join(SRV, f), path.join(mapp, f)); fs.writeFileSync(path.join(mapp, 'nyckel'), 'provnyckel');
  srv = cp.spawn('python3', ['-I', '-B', path.join(mapp, 'skrivut.py')], { env:Object.assign({}, process.env, { FARG_PORT:String(NATPORT), FARG_URSPRUNG:new URL(h.bas).origin }), stdio:['ignore', 'ignore', 'inherit'] });
  await tills(async () => { try { return (await hjalp.hamta(NATPORT, '/knapp/tid')).status === 200; } catch(e) { return false; } }, 'servern');
  await tf.setViewportSize({ width:1280, height:752 });
  await tf.evaluate(p => { TVK = null; TVS = 'av'; NATK = { bas:`http://127.0.0.1:${p}`, nyckel:'provnyckel' }; }, NATPORT); await spel(); await tryck('[data-act=start]');
  await tills(() => tf.evaluate(() => NAT.st === 'ok'), 'rummet'); G = await telefoner(await tf.evaluate(() => `${NATSIDA}#${NATK.bas.replace(/^https?:\/\//, '')}/${NATK.rum}`)); await omgang(G, 'Med padda');
  await h.klar();
});
