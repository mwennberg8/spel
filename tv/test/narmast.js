/* Närmast vinner: alla skriver ett tal på sin telefon och den som är närmast får poängen. Med tv-appens
   riktiga server och tre telefoner.
     node tv/test/narmast.js [mapp för skärmbilder] */
const hjalp = require('./hjalp.js'), { starta, kor, kolla, tills, vanta } = hjalp;
const N = require('../../narmast.js').NARMAST.concat(require('../../hamtat.js').narmast);
const PORT = +process.env.PORT || 8794, hamta = (vag, o) => hjalp.hamta(PORT, vag, o);

kor(async () => {
  let slut = false;
  const server = await hjalp.tvServer(PORT);
  let sistaLage = '';
  const h = await starta({ fore: async h => {
    await h.tv.exposeFunction('tillKnappar', (n, j) => { sistaLage = j; server.skriv(`KNAPPAR ${n} ${j}`); });
    await h.tv.addInitScript(p => { window.med = '[]'; Object.assign(window.TvApp, { info:() => JSON.stringify({ ip:'127.0.0.1', port:p, kod:'K7PD', knappkod:'KN4P' }), knappar:(n, j) => window.tillKnappar(n, j), knappsida(){}, kopplade:() => window.med }); }, PORT);
  } });
  h.stopp = () => { slut = true; server.stopp(); };
  const { tv, tf } = h, ORIGIN = { headers:{ Origin:'https://mwennberg8.github.io' } };
  (async () => { let n = -1; while (!slut) { try { const r = JSON.parse((await hamta(`/fjarr?k=K7PD&efter=${n}`, ORIGIN)).t); if (n >= 0) for (const t of r.tryck) await tf.evaluate(x => tvTryck(x), t); n = r.n; } catch(e) { await vanta(100); } } })();

  console.log('Frågorna');
  const r = await tf.evaluate(() => ({ kat:[...new Set(INBYGGDA.map(f => f.kat))], id:NARMFRAGOR.map(f => f.id) }));
  kolla(N.length >= 90 && new Set(r.id).size === N.length, N.length + ' frågor, inga dubbletter');
  kolla(N.every(([k, n, q, a, e, f]) => r.kat.includes(k) && n >= 1 && n <= 5 && q.endsWith('?') && Number.isInteger(a) && a >= 0 && a <= 9999999 && typeof e === 'string' && e && f), 'alla är kompletta och har en enhet');
  kolla(await tf.evaluate(() => narmTal(4008, 'mil').replace(/\s/g, ' ') === '4 008 mil' && narmTal(1886, '') === '1886' && narmLas('40 075') === 40075 && narmLas('') === null && narmLas('12345678') === null), 'talen läses och skrivs rätt');

  console.log('Lottningen');
  await h.tryck('[data-act=variant][data-v=snabb]'); await tills(() => h.lage && h.lage.snabb, 'varianten');
  for (const p of ['5', '4', '3']) { const l = tf.locator(`[data-act=pbort][data-p="${p}"]`); if (await l.count()) await l.click(); }
  await tf.fill('#p0', 'Markus'); await tf.fill('#p1', 'Sara'); await tf.fill('#p2', 'Lisa');
  await h.utanFoton(); await h.tryck('[data-act=start]'); await h.vy('plan');
  const lott = await tf.evaluate(() => { curRound().cats[0].t = 'Världen'; curRound().cats[1].t = 'Djur'; curRound().cats[2].t = 'Sport'; const ut = []; for (let i = 0; i < 30; i++) { S.spec = null; S.dbl = S.dbl.map(() => pickDoubles()); specI(0, 0); const l = []; for (let c = 0; c < 6; c++) for (let r = 0; r < 5; r++) if (specI(c, r) === 'narm') l.push(c); ut.push(l); } return ut; });
  kolla(lott.every(l => l.length === 2 && l[0] !== l[1]), 'två rutor per omgång, i olika kategorier');
  kolla(await tf.evaluate(() => { lsSet('fk-regler', { narmast:false }); const n = [0,1,2,3,4,5].some(c => [0,1,2,3,4].some(r => specI(c, r) === 'narm')); lsSet('fk-regler', {}); return !n; }), 'går att stänga av');

  const G = [];
  for (const i of [0, 1, 2]) {
    const s = await (await h.b.newContext({ viewport:{ width:360, height:i === 2 ? 560 : 720 }, deviceScaleFactor:2, isMobile:true, hasTouch:true })).newPage();
    s.setDefaultTimeout(5000); s.on('pageerror', e => h.fel.push('telefon ' + i + ': ' + e.message));
    await s.goto(`http://127.0.0.1:${PORT}/?k=KN4P`); await s.locator('.namn button').nth(i).tap(); G.push(s);
  }
  const oppna = async (q, cell = '0-2') => {
    await tf.evaluate(([q, cell]) => { TVRES = null; S.used = S.used.map(() => []); S.dbl = S.dbl.map(() => []); S.spec = S.dbl.map(() => ({ [cell]:'narm' })); S.klipprutor = S.dbl.map(() => []); const f = NARMFRAGOR.find(x => x.q.includes(q)); curRound().cats[+cell[0]].t = f.kat; lsSet('fk-media', NARMFRAGOR.filter(x => x !== f && x.kat === f.kat).map(x => x.id)); render(); }, [q, cell]);
    await h.tryck('#cell-' + cell); await h.vy('fraga');
    for (const s of G) await s.locator('#narmtal').waitFor();
  };
  const svara = async (s, t) => { await s.fill('#narmtal', String(t)); await s.locator('#narmskicka').tap(); };
  const poang = () => tf.evaluate(() => S.scores.join());

  console.log('Alla svarar');
  await oppna('runt jorden vid ekvatorn');
  kolla(/Skriv ditt svar på telefonen/i.test(await h.tvText()) && h.lage.timer.dur === 45, 'tv:n ber alla skriva, med 45 sekunder'); await h.bild(tv, 'narm-1-tv'); await h.ryms('frågan');
  kolla(await G[0].evaluate(() => !document.getElementById('knapp').offsetParent && document.getElementById('narmenhet').textContent === 'mil'), 'telefonen visar ett fält med enheten i stället för knappen');
  kolla(!/\b4008\b|"a"/.test(sistaLage), 'svaret skickas inte till telefonerna');
  for (const s of G) kolla(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('narmskicka').getBoundingClientRect().bottom <= innerHeight), 'fältet ryms på telefonen');
  await h.bild(G[1], 'narm-2-skriv'); await h.bild(tf, 'narm-2-spelet');
  await svara(G[1], 3500); await tills(async () => /Väntar på Markus och Lisa/.test(await G[1].innerText('#narmtext')), 'Saras svar'); kolla(await tf.evaluate(() => S.open.narm.svar[1]) === 3500, 'svaret kommer fram');
  await tills(async () => /1 av 3 har svarat/.test(await h.tvText()), 'tv'); await h.bild(tv, 'narm-3-tv'); await h.bild(G[1], 'narm-3-inne'); kolla(!/3500|3 500/.test(sistaLage + JSON.stringify(h.lage) + await h.tvText()), 'ingen annan ser gissningen');
  /* Två skickar på samma gång. */
  await Promise.all([svara(G[0], 9999999), svara(G[2], 4100)]); await h.vy('plan');
  kolla(await poang() === '0,0,' + await tf.evaluate(() => val(2)) && await tf.evaluate(() => ans()) === 2, 'närmast får poängen och väljer nästa ruta, även när två skickar samtidigt');
  await vanta(1300); const t = (await h.tvText()).replace(/\s+/g, ' '); kolla(/Närmast: Lisa! \+300/i.test(t) && /4 100 mil/.test(t) && /9 999 999 mil/.test(t) && /4 008 mil/.test(t), 'tv:n visar allas svar och det rätta'); await h.bild(tv, 'narm-4-res'); await h.ryms('resultatet');
  await h.tryck('[data-act=undo]'); await h.vy('fraga'); kolla(await poang() === '0,0,0' && await tf.evaluate(() => S.open.narm.ord.length) === 3, 'ångra går tillbaka utan att svaren försvinner');
  await h.tryck('[data-act=narmklar]'); await vanta(450); await h.tryck('[data-act=narmklar]'); await h.vy('plan'); kolla(await tf.evaluate(() => S.scores[2]) === 300, 'och Visa resultatet avgör igen');

  await tf.evaluate(() => { const r = TVRES; r.narm = ['Alexandra', 'Bertil', 'Cecilia', 'David', 'Elisabeth', 'Fredrik', 'Gunilla', 'Henrik'].map((n, i) => ({ n, v:narmTal(4008 + i * 900000, 'meter per sekund'), vann:i < 2, p:i < 2 ? 1000 : 0 })); r.id = 'x'; r.q = NARMFRAGOR.map(f => f.q).sort((a, b) => b.length - a.length)[0]; render(); });
  await vanta(1300); await h.bild(tv, 'narm-4-manga'); await h.ryms('åtta svar');
  console.log('Lika nära och prick rätt');
  await tf.evaluate(() => { S.scores = [0, 0, 0]; }); await oppna('Hur många tidszoner', '1-0'); await svara(G[0], 10); await svara(G[1], 12); await svara(G[2], 0); await h.vy('plan');
  kolla(await poang() === '100,100,0', 'lika nära ger poäng till båda, och svaret noll går att skicka'); await h.bild(tv, 'narm-5-lika', 1300); kolla(/\+100 var/i.test(await h.tvText()) && (await tv.locator('.narml em').allInnerTexts()).join() === '+100,+100', 'tv:n visar vad var och en får när flera är lika nära'); await h.ryms('lika nära');
  await oppna('Turning Torso', '1-1'); const ratt = await tf.evaluate(() => S.open.narm.a);
  await svara(G[0], ratt); await svara(G[1], ratt + 15);
  await tills(() => tf.evaluate(() => S.open.narm.ord.length === 2), 'två svar'); await h.knapp('ok', 'ok'); await vanta(500); await h.knapp('ok'); await h.vy('plan'); await tills(async () => /Prick rätt: Markus!/i.test(await h.tvText()), 'prick rätt'); kolla(true, 'fjärrkontrollen kan visa resultatet innan alla har svarat');

  console.log('Utan telefon');
  await tf.evaluate(() => { KNAPPKOD = 'KN4P'; tvKnapp = true; });
  await oppna('Turning Torso', '2-0'); await h.tryck('[data-act=narmandra]'); await tf.fill('#narm-1', '150'); await svara(G[0], 200); await tills(() => tf.evaluate(() => S.open.narm.ord.length === 1), 'Markus svar');
  kolla(await tf.inputValue('#narm-1') === '150' && /Markus/i.test(await tf.innerText('#narmstatus')), 'det som skrivs i spelet ligger kvar när någon annan svarar'); await h.bild(tf, 'narm-6-spelet');
  await tf.locator('[data-act=narmsvar][data-s="1"]').click(); await tills(() => tf.evaluate(() => S.open.narm.ord.length === 2), 'Saras svar'); kolla(!/150/.test(await tf.innerText('#modal')), 'gissningen göms när den är skickad'); await tills(async () => /Väntar på Lisa/.test(await G[1].innerText('#narmtext')), 'telefonen vet det'); kolla(await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'ryms på 360 px');
  await tf.evaluate(() => { sattMig(2); NARMANDRA = false; render(); }); kolla(await tf.locator('#modal label').allInnerTexts().then(t => t.join() === 'Ditt svar'), 'den som styr ser bara sitt eget fält');
  /* En telefon som får ordet men tystnar ska inte stoppa de andra. */
  await hamta(`/knapp?k=KN4P&s=2&nyckel=${JSON.parse(sistaLage).nyckel}`, { method:'POST' }); await tills(() => tf.evaluate(() => NARMLAS && NARMLAS.i === 2), 'ordet'); await tills(() => tf.evaluate(() => !NARMLAS), 'släppt', 7000); kolla(true, 'en telefon som tystnar släpper ordet');
  await tf.locator('[data-act=nyfraga]').click(); await tills(() => tf.evaluate(() => !S.open.narm), 'vanlig'); kolla(true, 'Redan fått ger en vanlig fråga när kategorin är slut');
  await tills(async () => (await G[0].innerText('#knapp')).toLowerCase() === 'tryck!', 'knappen'); kolla(await G[0].locator('#knapp').isVisible() && !await G[0].locator('#narm').isVisible(), 'och knappen är tillbaka på telefonerna');

  console.log('De längsta frågorna ryms');
  const ord = t => Math.max(...t.split(' ').map(x => x.length)), langst = f => [...N].sort((a, b) => f(b) - f(a))[0][2];
  for (const [namn, q] of Object.entries({ frågan:langst(x => x[2].length), fakta:langst(x => x[5].length), ordet:langst(x => ord(x[5])), talet:langst(x => x[3]) })) {
    await tf.evaluate(() => { S.open = null; S.scores = [0, 0, 0]; render(); }); await oppna(q); await h.ryms('längsta ' + namn);
    for (const s of G) kolla(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('narmskicka').getBoundingClientRect().bottom <= innerHeight), 'och på telefonen');
    for (const s of G) await svara(s, 9999999); await h.vy('plan'); await tills(async () => /Lika nära|Närmast/i.test(await h.tvText()), 'resultatet'); await vanta(1300);
    await h.ryms('längsta ' + namn + ' med svaret'); await h.bild(tv, 'narm-8-' + namn, 1300); await h.bild(tf, 'narm-8-tf-' + namn, 0);
  }

  console.log('Utan tv och utan telefoner');
  await tf.evaluate(() => { TVK.pa = false; TVS = 'av'; S.open = null; S.scores = [0, 0, 0]; S.used = S.used.map(() => []); S.spec = S.dbl.map(() => ({ '0-0':'narm' })); lsSet('fk-media', []); curRound().cats[0].t = 'Djur'; render(); });
  await h.tryck('#cell-0-0'); const a = await tf.evaluate(() => S.open.narm.a);
  await tf.fill('#narm-0', String(a + 5)); await tf.press('#narm-0', 'Enter'); await tf.fill('#narm-1', String(a + 1)); await tf.press('#narm-1', 'Enter'); await tf.fill('#narm-2', String(a + 9)); await tf.press('#narm-2', 'Enter');
  await tf.locator('.narmlista').waitFor(); kolla(await poang() === '0,100,0' && /Närmast: Sara! \+100/.test(await tf.innerText('#modal')), 'alla skriver i spelet, och resultatet visas där'); await h.bild(tf, 'narm-7-utan'); await h.tryck('[data-act=stang]'); kolla(await tf.evaluate(() => !S.open && ans() === 1), 'vinnaren väljer nästa ruta');
  await h.klar();
});
