/* Vilket år: alla placerar en händelse på en tidslinje på sin telefon och den som är närmast får
   poängen. Med tv-appens riktiga server och tre telefoner.
     node tv/test/vilketar.js [mapp för skärmbilder] */
const hjalp = require('./hjalp.js'), { starta, kor, kolla, tills, vanta } = hjalp;
const H = require('../../hamtat.js'), { NARMAST:N0, VILKETAR:V0 } = require('../../narmast.js'), NARMAST = N0.concat(H.narmast), N = V0.concat(H.vilketar);
const PORT = 8795, hamta = (vag, o) => hjalp.hamta(PORT, vag, o);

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
  const r = await tf.evaluate(() => ({ kat:[...new Set(INBYGGDA.map(f => f.kat))], id:ARFRAGOR.concat(NARMFRAGOR).map(f => f.id), bank:INBYGGDA.filter(arFraga).length, far:ARFRAGOR.map(f => [f.a, arFran(f)]) }));
  kolla(N.length >= 100 && new Set(r.id).size === N.length + NARMAST.length, N.length + ' händelser och ' + r.bank + ' ur frågebanken, inga dubbletter');
  kolla(N.every(([k, n, q, a, f]) => r.kat.includes(k) && n >= 1 && n <= 5 && /^Vilket år .*\?$/.test(q) && a >= 1000 && a <= 2026 && f), 'alla är kompletta');
  kolla(N.every(x => !new RegExp(x[3]).test(x[4])), 'inget årtal står i sin egen faktarad');
  kolla(r.far.every(([a, f]) => a >= f + 5) && r.far.some(([a, f]) => a > 1950 && f < 1900), 'tidslinjen rymmer svaret, och längden avslöjar det inte');

  console.log('Lottningen');
  await h.tryck('[data-act=variant][data-v=snabb]'); await tills(() => h.lage && h.lage.snabb, 'varianten');
  for (const p of ['5', '4', '3']) { const l = tf.locator(`[data-act=pbort][data-p="${p}"]`); if (await l.count()) await l.click(); }
  await tf.fill('#p0', 'Markus'); await tf.fill('#p1', 'Sara'); await tf.fill('#p2', 'Lisa');
  await h.utanFoton(); await h.tryck('[data-act=start]'); await h.vy('plan');
  const lott = await tf.evaluate(() => { ['Världen', 'Djur', 'Sport', 'Historia', 'Musik', 'Film & TV'].forEach((t, i) => { curRound().cats[i].t = t; }); const ut = []; for (let i = 0; i < 30; i++) { S.spec = null; S.dbl = S.dbl.map(() => pickDoubles()); specI(0, 0); const l = []; for (let c = 0; c < 6; c++) for (let r = 0; r < 5; r++) if (['ar', 'narm'].includes(specI(c, r))) l.push([specI(c, r), c]); ut.push(l); } return ut; });
  kolla(lott.every(l => l.filter(x => x[0] === 'ar').length === 2 && l.filter(x => x[0] === 'narm').length === 2 && new Set(l.map(x => x[1])).size === 4), 'två rutor med år och två med tal, alla i olika kategorier');
  kolla(await tf.evaluate(() => { lsSet('fk-regler', { vilketar:false }); const n = [0,1,2,3,4,5].some(c => [0,1,2,3,4].some(r => specI(c, r) === 'ar')); lsSet('fk-regler', {}); return !n; }), 'går att stänga av för sig');

  const G = [];
  for (const i of [0, 1, 2]) {
    const s = await (await h.b.newContext({ viewport:{ width:360, height:i === 2 ? 560 : 720 }, deviceScaleFactor:2, isMobile:true, hasTouch:true })).newPage();
    s.setDefaultTimeout(5000); s.on('pageerror', e => h.fel.push('telefon ' + i + ': ' + e.message));
    await s.goto(`http://127.0.0.1:${PORT}/?k=KN4P`); await s.locator('.namn button').nth(i).tap(); G.push(s);
  }
  const oppna = async (q, cell = '0-2') => {
    await tf.evaluate(([q, cell]) => { TVRES = null; S.used = S.used.map(() => []); S.dbl = S.dbl.map(() => []); S.spec = S.dbl.map(() => ({ [cell]:'ar' })); S.klipprutor = S.dbl.map(() => []); const f = ARFRAGOR.find(x => x.q.includes(q)); curRound().cats[+cell[0]].t = f.kat; lsSet('fk-media', ARFRAGOR.filter(x => x !== f && x.kat === f.kat).map(x => x.id)); pool().filter(x => x.kat === f.kat && arFraga(x)).forEach(x => D.spelade.add(x.id)); render(); }, [q, cell]);
    await h.tryck('#cell-' + cell); await h.vy('fraga');
    for (const s of G) await s.locator('#arlinje').waitFor();
  };
  const dra = (s, ar) => s.locator('#arlinje').fill(String(ar)), svara = async (s, ar) => { await dra(s, ar); await s.locator('#narmskicka').tap(); };
  const poang = () => tf.evaluate(() => S.scores.join());

  console.log('Alla svarar');
  await oppna('invigdes Eiffeltornet');
  kolla(/Dra till rätt år på telefonen/i.test(await h.tvText()) && await tv.locator('.linje .bana').count() === 1 && await tv.locator('.giss').count() === 0, 'tv:n visar en tom tidslinje'); await h.bild(tv, 'ar-1-tv'); await h.ryms('frågan');
  kolla(!/1889/.test(sistaLage) && !/1889/.test(await h.tvText()), 'svaret skickas inte till telefonerna');
  kolla(await G[0].locator('#narmskicka').isDisabled() && /Dra till rätt år/.test(await G[0].innerText('#arstort')) && !await G[0].locator('#narmtal').isVisible(), 'man måste röra linjen innan man skickar');
  for (const s of G) kolla(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('narmtext').getBoundingClientRect().bottom <= innerHeight + 1), 'tidslinjen ryms på telefonen');
  const lada = await G[0].locator('#arlinje').boundingBox(); await G[0].touchscreen.tap(lada.x + lada.width * .8, lada.y + lada.height / 2);
  const forst = +await G[0].innerText('#arstort'); await G[0].locator('#arplus').tap(); await G[0].locator('#arplus').tap(); await G[0].locator('#arminus').tap();
  kolla(forst > 1900 && +await G[0].innerText('#arstort') === forst + 1, 'fingret på linjen väljer år, och plus och minus flyttar ett år'); await h.bild(G[0], 'ar-2-telefon'); await dra(G[2], 1750); await h.bild(G[2], 'ar-2-liten');
  await svara(G[1], 1880); await tills(async () => /Väntar på Markus och Lisa/.test(await G[1].innerText('#narmtext')), 'Saras svar'); kolla(await tf.evaluate(() => S.open.narm.svar[1]) === 1880 && +await G[0].innerText('#arstort') === forst + 1, 'året kommer fram, och de andras val ligger kvar');
  kolla(!/1880/.test(sistaLage + JSON.stringify(h.lage) + await h.tvText()), 'ingen annan ser gissningen'); await h.bild(tf, 'ar-3-spelet');
  await Promise.all([svara(G[0], 1901), svara(G[2], 1790)]); await h.vy('plan');
  kolla(await poang() === '0,300,0' && await tf.evaluate(() => ans()) === 1, 'närmast får poängen och väljer nästa ruta');
  await vanta(1300); const t = (await h.tvText()).replace(/\s+/g, ' '); kolla(/Närmast: Sara! \+300/i.test(t) && [1901, 1790, 1880, 1889].every(x => t.includes(x)) && await tv.locator('.giss').count() === 3, 'tv:n visar allas gissningar och det rätta året på linjen'); await h.bild(tv, 'ar-4-res'); await h.ryms('resultatet');
  await tf.evaluate(() => { const r = TVRES; r.id = 'x'; r.narm = ['Alexandra-Maria', 'Bertil', 'Cecilia', 'David', 'Elisabeth', 'Fredrik', 'Gunilla', 'Henrik'].map((n, i) => { const t = 1886 + i * 2; return { n, t, v:String(t), vann:i === 1 }; }); r.q = ARFRAGOR.map(f => f.q).sort((a, b) => b.length - a.length)[0]; r.fakta = ARFRAGOR.map(f => f.fakta).sort((a, b) => b.length - a.length)[0]; r.rop = ['Markus tar ledningen!']; render(); });
  await vanta(1300); await h.bild(tv, 'ar-4-manga'); await h.ryms('åtta gissningar på nästan samma år');
  kolla(await tv.evaluate(() => { const l = [...document.querySelectorAll('.giss')].map(e => e.getBoundingClientRect()); return l.length === 8 && l.every((a, i) => l.every((b, j) => i === j || a.right <= b.left || b.right <= a.left || a.bottom <= b.top + 1 || b.bottom <= a.top + 1)) && [...document.querySelectorAll('.giss')].every(e => e.scrollWidth <= e.clientWidth + 1); }), 'och inga namn täcker varandra');

  console.log('Ur frågebanken och i spelet');
  const id = await tf.evaluate(() => { TVRES = null; S.scores = [0, 0, 0]; S.used = S.used.map(() => []); S.spec = S.dbl.map(() => ({ '3-2':'ar' })); S.dbl = S.dbl.map(() => []); curRound().cats[3].t = 'Historia'; lsSet('fk-media', ARFRAGOR.map(f => f.id)); D.spelade.clear(); render(); return narmKvar('Historia', 'ar').map(f => f.id); });
  kolla(id.length > 5, id.length + ' årsfrågor om historia finns redan i banken'); await h.tryck('#cell-3-2'); await h.vy('fraga');
  const n = await tf.evaluate(() => S.open.narm); kolla(id.includes(n.id) && n.a >= n.fran && n.a <= n.till, 'en av dem används med tidslinje');
  await tf.evaluate(() => { KNAPPKOD = 'KN4P'; tvKnapp = true; NARMANDRA = false; render(); }); await h.tryck('[data-act=narmandra]'); await tf.locator('#narm-1').fill(String(n.a)); await svara(G[0], n.fran);
  await tills(() => tf.evaluate(() => S.open.narm.ord.length === 1), 'Markus'); kolla(await tf.inputValue('#narm-1') === String(n.a) && await tf.innerText('#narmar-1') === String(n.a), 'det som dras i spelet ligger kvar när någon annan svarar'); await h.bild(tf, 'ar-5-spelet');
  await tf.locator('[data-act=narmsvar][data-s="1"]').click(); await svara(G[2], n.till); await h.vy('plan');
  kolla(/^0,\d+,0$/.test(await poang()) && await tf.evaluate(id => arSpelad(id), n.id), 'rätt år ger poäng, och frågan räknas som spelad');
  await tf.evaluate(() => { D.spelade.clear(); });
  await h.klar();
});
