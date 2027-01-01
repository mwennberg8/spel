/* Den som styr spelet har sin knapp i spelet. Hela kedjan är på riktigt: spelet skickar till
   tv-appens server, och både den egna knappen och de andras telefoner trycker mot den.
     node tv/test/minknapp.js [mapp för skärmbilder] */
const { hamta, tvServer, starta, kor, kolla, tills, vanta } = require('./hjalp.js');
const PORT = 8792;
kor(async () => {
  let h = null, sistaLage = '';
  const server = await tvServer(PORT, j => { if (h) { h.lage = JSON.parse(j); h.tv.evaluate(x => window.visaLage(x), j).catch(() => {}); } });
  const TRYCK = [];      /* alla tryck från telefonen som styr, så som servern får dem */
  h = await starta({ koppla:false, fore: async h => {
    await h.tv.exposeFunction('tillKnappar', (n, j) => { sistaLage = j; server.skriv(`KNAPPAR ${n} ${j}`); });
    await h.tv.exposeFunction('tillServern', j => server.skriv(j));
    await h.tv.addInitScript(p => { window.med = '[]'; Object.assign(window.TvApp, { info:() => JSON.stringify({ ip:'127.0.0.1', port:p, kod:'K7PD', knappkod:'KN4P' }), knappar:(n, j) => window.tillKnappar(n, j), knappsida(){}, kopplade:() => window.med, skicka:j => window.tillServern(j) }); }, PORT);
    /* Servern godtar bara spelets riktiga adress, så anropen skickas vidare med den. */
    await h.tf.route(`http://127.0.0.1:${PORT}/**`, async r => { const q = r.request(), u = new URL(q.url()); if (u.pathname === '/knapp' && q.method() === 'POST') TRYCK.push(u.search);
      try { const s = await new Promise((j, n) => { const x = require('http').request({ host:'127.0.0.1', port:PORT, path:u.pathname + u.search, method:q.method(), headers:{ Origin:'https://mwennberg8.github.io', 'Content-Length':Buffer.byteLength(q.postData() || '') } }, s => { let t = ''; s.setEncoding('utf8'); s.on('data', d => t += d); s.on('end', () => j({ status:s.statusCode, t })); }); x.on('error', n); x.end(q.postData() || ''); });
        await r.fulfill({ status:s.status, body:s.t, headers:{ 'access-control-allow-origin':'*', 'content-type':'application/json' } }); } catch(e) { await r.abort().catch(() => {}); } });
  } });
  h.stopp = () => { clearInterval(mt); server.stopp(); };
  const { tv, tf } = h, mt = setInterval(() => { server.skriv('KOPPLADE'); tv.evaluate(m => { window.med = m; }, server.med).catch(() => {}); }, 200);
  const min = () => tf.locator('#minknapp'), minVisar = t => tills(async () => await min().count() && (await min().innerText()).toLowerCase().startsWith(t.toLowerCase()), 'min knapp visar ' + t);

  console.log('Välj sin egen knapp');
  await tf.evaluate(p => tvAnslut({ ip:'127.0.0.1', port:p, kod:'K7PD' }), PORT);
  await tills(() => tf.evaluate(() => TVS === 'ok'), 'kopplad');
  kolla(!await tf.locator('#minval').count(), 'valet finns bara i Snabbast på knappen');
  await h.tryck('[data-act=variant][data-v=snabb]'); await tf.locator('#minval').waitFor();
  await tills(() => tf.evaluate(() => KNAPPKOD === 'KN4P'), 'knappkoden', 9000); kolla(true, 'spelet får knappkoden av tv:n');
  for (const p of ['5', '4', '3']) { const l = tf.locator(`[data-act=pbort][data-p="${p}"]`); if (await l.count()) await l.click(); }
  await tf.selectOption('#minval', '0');
  await tf.fill('#p0', 'Markus'); await tf.fill('#p1', 'Anna'); await tf.fill('#p2', 'Lisa');
  kolla(await tf.evaluate(() => minSpelare() === 0 && document.querySelector('#minval').selectedOptions[0].textContent === 'Markus'), 'valet följer med när namnet skrivs');
  await h.tryck('[data-act=ordna]'); await h.tryck('[data-act=pned][data-p="0"]'); kolla(await tf.evaluate(() => minSpelare() === 1 && S.names[1] === 'Markus'), 'och när ordningen ändras');
  await h.tryck('[data-act=pupp][data-p="1"]'); await h.tryck('[data-act=ordna]');
  await tills(() => tv.evaluate(() => document.querySelectorAll('.namn .med').length === 1), 'bocken'); kolla(true, 'tv:n bockar av den som styr');
  await tf.locator('#minval').scrollIntoViewIfNeeded(); await h.bild(tf, 'min-1-valj');
  const G = [];
  for (const i of [1, 2]) { const s = await (await h.b.newContext({ viewport:{ width:360, height:720 }, isMobile:true, hasTouch:true })).newPage(); s.setDefaultTimeout(4000); await s.goto(`http://127.0.0.1:${PORT}/?k=KN4P`); await s.locator('.namn button').nth(i).tap(); G[i] = s; }
  const visar = (s, t) => tills(async () => (await s.locator('#knapp').innerText()).toLowerCase() === t.toLowerCase(), 'knappen visar ' + t);

  console.log('Samma väg för alla');
  await h.utanFoton(); await h.tryck('[data-act=start]'); await h.vy('plan');
  await tf.evaluate(() => { S.spec = [{}, {}, {}]; S.dbl = [[], [], []]; S.turn = 2; render(); });
  const oppna = async (c, r) => { await tf.evaluate(() => { TVRES = null; render(); }); await h.tryck(`#cell-${c}-${r}`); await minVisar('Tryck!'); await visar(G[1], 'Tryck!'); await visar(G[2], 'Tryck!'); };
  const ner = s => s.dispatchEvent('pointerdown');
  await oppna(0, 0); await h.bild(tf, 'min-2-tryck');
  const lada = await min().boundingBox(), andra = await tf.locator('#modal .qcard button').evaluateAll(e => Math.max(...e.map(x => x.getBoundingClientRect().bottom)));
  kolla(lada.height >= 110 && lada.width >= 320 && lada.y - andra > 20, 'min knapp är stor och ligger skild från de andra (' + Math.round(lada.y - andra) + ' px)');
  kolla(!await tf.locator('#modal [data-act=knapp]').count(), 'de andras namn är undangömda');
  /* Håll kvar trycket på vägen till servern: då får inget hända i spelet. */
  await tf.evaluate(() => { window.riktig = window.fetch; window.fetch = (u, o) => /\/knapp/.test(u) && o.method === 'POST' ? new Promise(r => setTimeout(r, 400)).then(() => window.riktig(u, o)) : window.riktig(u, o); });
  await ner(min()); await vanta(150);
  kolla(await tf.evaluate(() => S.open.snabb == null) && (await min().innerText()).toLowerCase().startsWith('tryckt'), 'mitt tryck räknas inte förrän servern har fått det');
  await ner(G[1].locator('#knapp')); await visar(G[1], 'Du var först!'); await minVisar('Du är 2:a'); kolla(await tf.evaluate(() => S.open.snabb === 1), 'når Annas tryck servern före mitt är det Anna som är först');
  await tf.evaluate(() => { window.fetch = window.riktig; }); await vanta(400); kolla(await tf.evaluate(() => S.open.snabb === 1 && S.open.ko.join() === '0'), 'mitt sena tryck ställer mig i kön, en gång');
  kolla(!await tf.locator('#modal [data-act=dres]').count() && /svarar högt/.test(await tf.innerText('#modal')), 'Anna dömer på sin telefon, inte här');
  await h.bild(tf, 'min-3-anna');

  console.log('Fel svar: den som sett svaret spärras');
  const reveal = async () => { await h.visaSvar(); };
  const dom = async t => tf.locator('[data-act=dres]', { hasText:t }).first().click();
  await reveal(); await dom(/fel/i); await minVisar('Spärrad'); await visar(G[2], 'Tryck!'); await h.bild(tf, 'min-4-sparrad');
  await ner(min()); await vanta(200); kolla(await tf.evaluate(() => S.open.snabb == null), 'spärrad knapp gör inget');
  await ner(G[2].locator('#knapp')); await visar(G[2], 'Din tur!'); await dom(/fel/i);
  await h.vy('plan'); kolla(await tf.evaluate(() => !S.open), 'frågan stängs när bara den som sett svaret är kvar');

  console.log('Den som styr är först');
  await oppna(1, 0); await ner(min()); await minVisar('Du var först!'); await visar(G[1], 'Tryck!'); kolla(await tf.evaluate(() => S.open.snabb === 0), 'mitt tryck gick fram');
  await tills(() => tv.evaluate(() => document.getElementById('ruta').innerText.includes('Markus var först!')), 'tv'); kolla(true, 'tv:n visar det');
  await h.bild(tf, 'min-5-forst'); await reveal(); await dom(/rätt/i); await h.vy('plan'); kolla(await tf.evaluate(() => S.scores[0] === val(0)), 'och ger poäng');

  console.log('Kön när den som styr är med');
  await oppna(3, 0); await ner(G[1].locator('#knapp')); await visar(G[1], 'Du var först!'); await minVisar('Tryck!'); await h.bild(tf, 'min-7-kan-koa');
  await ner(min()); await minVisar('Du är 2:a'); await h.bild(tf, 'min-7-ko'); await vanta(650);
  await h.dubbel(G[1]); await G[1].locator('#fel').waitFor(); await vanta(650); await G[1].locator('#fel').tap();
  await minVisar('Din tur!'); kolla(await tf.evaluate(() => S.open.snabb === 0 && !S.open.sett), 'fel svar på Annas telefon ger mig chansen, utan att jag har sett svaret');
  await vanta(650); await G[2].locator('#knapp').dispatchEvent('pointerdown'); await visar(G[2], 'Du är 2:a'); await reveal(); await dom(/rätt/i); await h.vy('plan'); kolla(true, 'och jag dömer mig själv här');

  console.log('Barnfråga: allas tryck gäller efter 8 sekunder');
  const barnfraga = async cell => { await tf.evaluate(() => { TVRES = null; S.barn = [0, 5, 0]; S.barnNr = 0; render(); }); await h.tryck('#cell-' + cell); await visar(G[1], 'Tryck!'); await minVisar('Vänta'); await visar(G[2], 'Vänta'); return Date.now(); };
  const ingen = () => tf.evaluate(() => S.open.snabb == null && !(S.open.ko || []).length), ser = async () => [await min().innerText(), await min().getAttribute('class'), await G[2].locator('#spel').innerText(), await G[2].locator('#spel').getAttribute('class'), await tv.locator('.tryckpa').innerText(), await tv.locator('.stol.vila').count()].join('|');
  let t0 = await barnfraga('0-1'); const innan = await ser(); await vanta(6800 - (Date.now() - t0)); await ner(min()); await ner(G[2].locator('#knapp')); await vanta(400); kolla(await ingen(), 'efter 7 sekunder händer inget när de vuxna trycker');
  await vanta(8600 - (Date.now() - t0)); kolla(await ser() === innan, 'efter 8 sekunder ser telefonerna och tv:n likadana ut'); await h.bild(tf, 'min-9-barnfraga');
  await ner(G[2].locator('#knapp')); await visar(G[2], 'Du var först!'); kolla(await tf.evaluate(() => S.open.snabb === 2 && T.dur === 10 && avdrag(S.open) > 0), 'men nu gäller en vuxens tryck från telefonen, med vanlig svarstid');
  await reveal(); await dom(/rätt/i); await h.vy('plan');
  await barnfraga('1-1'); await tf.evaluate(() => { T.left = 22.2; }); await tills(() => tf.evaluate(() => S.open.slappt), 'släppt'); await vanta(200); await ner(min()); await minVisar('Du var först!'); kolla(await tf.evaluate(() => S.open.snabb === 0), 'och från den som styr spelet');
  await reveal(); await dom(/fel/i); await visar(G[1], 'Tryck!'); kolla((await min().innerText()).toLowerCase().startsWith('spärrad'), 'svarar en vuxen fel kan barnet fortfarande svara'); await ner(G[1].locator('#knapp')); await visar(G[1], 'Din tur!'); kolla(await tf.evaluate(() => T.dur === 20 && avdrag(S.open) === 0), 'med barnets svarstid och utan minus');
  await dom(/rätt/i); await h.vy('plan'); await tf.evaluate(() => { S.barn = [0, 0, 0]; render(); });

  console.log('Den som saknar knapp');
  await oppna(2, 0); await h.tryck('[data-act=utanknapp]'); kolla(await tf.locator('#modal [data-act=knapp]').allInnerTexts().then(t => t.join() === 'Anna,Lisa'), 'namnen kan tas fram, utan mitt eget'); await h.bild(tf, 'min-6-saknar');
  const fore = TRYCK.length; await tf.locator('#modal [data-act=knapp]', { hasText:'Lisa' }).click(); await tills(() => tf.evaluate(() => S.open.snabb === 2), 'Lisa'); kolla(TRYCK.length === fore + 1, 'trycket åt någon annan går också via servern');
  kolla(await tf.locator('#modal .cta[data-act=reveal]').count() === 1, 'den som saknar knapp får svaret visat i spelet');

  console.log('Ny fråga nollställer');
  await h.tryck('[data-act=undo]').catch(() => {}); await tf.evaluate(() => { S.open.snabb = null; S.open.sparr = [1]; S.open.sett = false; commit(); });
  await h.tryck('[data-act=nyfraga]'); kolla(await tf.evaluate(() => !(S.open.sparr || []).length && S.open.snabb == null), 'Redan fått – ny fråga öppnar knapparna för alla'); await visar(G[1], 'Tryck!');

  console.log('Turordning över många tryck');
  let ratt = 0; const N = 10;
  for (let i = 0; i < N; i++) {
    await minVisar('Tryck!'); await visar(G[1], 'Tryck!');
    const a = i % 2 ? min() : G[1].locator('#knapp'), b = i % 2 ? G[1].locator('#knapp') : min();
    await Promise.all([ner(a), vanta(30).then(() => ner(b))]);
    await tills(() => tf.evaluate(() => S.open.snabb != null), 'någon först'); if (await tf.evaluate(() => S.open.snabb) === (i % 2 ? 0 : 1)) ratt++;
    await vanta(150); await tf.evaluate(() => { nollaTryck(S.open); mkTryckt = 0; commit(); });
  }
  kolla(ratt === N, `den som tryckte 30 ms tidigare var först ${ratt} av ${N} gånger, varannan gång den som styr`);

  kolla(await tf.locator('.figur').count() === 0 && await tv.locator('.figur').count() === 0, 'inga djur vid namnen');

  console.log('Kartnålen på telefonen som styr');
  await tf.setViewportSize({ width:360, height:720 });
  const karta = async rad => {
    await tf.evaluate(rad => { TVRES = null; S.open = null; S.scores = [0, 0, 0]; S.used = S.used.map(() => []); S.spec = S.dbl.map(() => ({ ['5-' + rad]:'karta' })); curRound().cats[5].t = 'Världen'; render(); }, rad);
    await h.tryck('#cell-5-' + rad); await tf.locator('[data-kartval="0"] canvas').waitFor(); for (const i of [1, 2]) await G[i].locator('#kartval canvas').waitFor(); await vanta(400);
  };
  const minNal = () => tf.evaluate(() => KARTVAL.w.v), nalar = async () => { await h.vy('plan'); return tf.evaluate(() => TVRES.narm.map(x => [x.i, x.t]).sort().join(' ')); }, skicka = async i => { await G[i].locator('#kartval button').first().tap(); await G[i].locator('#narmskicka').tap(); };
  await tf.evaluate(() => { KARTFRAGOR.forEach(f => { if (f.par && f.a !== 'Eiffeltornet, Paris') f.kat = '-'; }); lsSet('fk-media', KARTFRAGOR.filter(f => f.kat === 'Världen' && !f.par).map(f => f.id).slice(1)); });
  await karta(1); const knapp = tf.locator('[data-act=kartsvar]'); kolla(/min nål/i.test(await knapp.innerText()) && await knapp.isDisabled() && !await tf.locator('.kartvem').count(), 'min egen karta kommer fram direkt');
  await h.bild(tf, 'min-8-karta'); kolla(await tf.evaluate(() => { const r = document.querySelector('[data-act=kartsvar]').getBoundingClientRect(); return r.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth; }), 'kartan och Skicka ryms på skärmen');
  const start = await minNal(), cdp = await tf.context().newCDPSession(tf), b = await tf.locator('[data-kartval] canvas').boundingBox(), ut = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints:x == null ? [] : [{ x, y:b.y + b.height / 2, id:1 }] }), x0 = b.x + b.width / 2;
  await ut('touchStart', x0); for (let x = 0; x <= 60; x += 6) { await ut('touchMove', x0 - x); await vanta(16); }
  await skicka(1); await tills(() => tf.evaluate(() => S.open.narm.ord.length === 1), 'Annas nål'); await ut('touchMove', x0 - 80); await ut('touchEnd'); await vanta(300);
  const dragen = await minNal(); kolla(dragen !== start && await knapp.isEnabled(), 'kartan går att dra, även när någon annan svarar under tiden');
  await knapp.tap(); await tills(() => tf.evaluate(() => S.open.narm.ord.length === 2), 'min nål'); kolla(!await tf.locator('[data-kartval]').count(), 'kartan försvinner när min nål är skickad'); await h.bild(tf, 'min-8-skickad');
  await skicka(2); kolla((await nalar()).includes('0,' + dragen), 'och nålen räknas där jag satte den');
  await karta(2); const orord = await minNal(); await tf.evaluate(() => { T.left = .2; }); const alla = await nalar(); kolla(alla.includes('0,' + orord) && alla.split(' ').length === 3, 'när tiden är ute skickas min nål där den står, som de andras');

  console.log('Utan tv');
  await h.tryck('#cell-4-0'); await minVisar('Tryck!');
  kolla(await tf.evaluate(() => { TVS = 'fel'; render(); return !document.getElementById('minknapp') && document.querySelectorAll('#modal [data-act=knapp]').length === 3; }), 'försvinner tv:n kommer alla namnen fram');
  kolla(await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'ryms på 360 px');
  await h.klar();
});
