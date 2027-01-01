/* Snabbast på knappen: spelet, tv-vyn, tv-appens riktiga server och tre spelares telefoner.
     node tv/test/knapp.js [mapp för skärmbilder] */
const hjalp = require('./hjalp.js'), { starta, kor, kolla, tills, vanta } = hjalp;
const PORT = 8790, hamta = (vag, o) => hjalp.hamta(PORT, vag, o);

kor(async () => {
  let slut = false;
  const server = await hjalp.tvServer(PORT);
  let sistaLage = '';
  const h = await starta({ fore: async h => {
    await h.tv.exposeFunction('tillKnappar', (n, j) => { sistaLage = j; server.skriv(`KNAPPAR ${n} ${j}`); });
    await h.tv.addInitScript(p => { window.med = '[]'; Object.assign(window.TvApp, { info:() => JSON.stringify({ ip:'127.0.0.1', port:p, kod:'K7PD', knappkod:'KN4P' }), knappar:(n, j) => window.tillKnappar(n, j), knappsida(h){ window.sida = h.length; }, kopplade:() => window.med }); }, PORT);
  } });
  h.stopp = () => { slut = true; server.stopp(); };
  const { tv, tf } = h;
  /* Spelets telefon hämtar trycken från servern, precis som tvLyssna gör. */
  const ORIGIN = { headers:{ Origin:'https://mwennberg8.github.io' } };
  (async () => { let n = -1; while (!slut) { try { const r = JSON.parse((await hamta(`/fjarr?k=K7PD&efter=${n}`, ORIGIN)).t); if (n >= 0) for (const t of r.tryck) await tf.evaluate(x => tvTryck(x), t); n = r.n; } catch(e) { await vanta(100); } } })();
  const mt = setInterval(() => { if (slut) return clearInterval(mt); server.skriv('KOPPLADE'); tv.evaluate(m => { window.med = m; }, server.med).catch(() => {}); }, 200);

  console.log('Servern');
  kolla((await hamta('/?k=FEL2')).status === 403 && (await hamta('/knapp?k=K7PD&s=0&efter=-1')).status === 403, 'fel kod ger ingen knapp, inte heller spelets egen kod');
  kolla((await hamta('/lage?k=KN4P', { method:'POST', ...ORIGIN })).status === 403 && (await hamta('/fjarr?k=KN4P&efter=0', ORIGIN)).status === 403, 'knappkoden kan inte styra spelet');
  kolla((await hamta('/knapp?k=KN4P&s=0&nyckel=x', { method:'POST' })).t === '{"ok":false}', 'inget tryck räknas innan en fråga visas');

  console.log('Välj variant');
  await h.tryck('[data-act=variant][data-v=snabb]');
  await tills(() => h.lage && h.lage.snabb, 'varianten på tv:n');
  for (const p of ['5', '4', '3']) { const l = tf.locator(`[data-act=pbort][data-p="${p}"]`); if (await l.count()) await l.click(); }
  await tf.fill('#p0', 'Markus'); await tf.fill('#p1', 'Anna <b>'); await tf.fill('#p2', 'Lisa');
  await tills(() => h.lage.spelare.length === 3 && h.lage.spelare[2].n === 'Lisa', 'tre spelare');
  kolla(/127\.0\.0\.1:8790\/\?k=KN4P/.test(await h.tvText()) && await tv.locator('.qr svg').count() === 1, 'tv:n visar QR-koden till knapparna');
  kolla(await tv.evaluate(() => window.sida > 10000), 'tv-appen får senaste sidan från webben');
  await h.tryck('[data-act=visaregler]'); kolla(await tf.evaluate(() => { const r = document.querySelector('.rules').innerText; return !/Stöld|Joker/.test(r) && /först på sin knapp/.test(r); }), 'reglerna gäller varianten');

  console.log('Spelarnas telefoner');
  const G = [];
  for (const [i, n] of [[0, 'Markus'], [1, 'Anna <b>'], [2, 'Lisa']]) {
    const s = await (await h.b.newContext({ viewport:{ width:360, height:i === 2 ? 560 : 720 }, deviceScaleFactor:2, isMobile:true, hasTouch:true })).newPage();
    s.setDefaultTimeout(4000); s.on('pageerror', e => h.fel.push('knapp ' + n + ': ' + e.message));
    await s.goto(`http://127.0.0.1:${PORT}/?k=KN4P`);
    await s.locator('.namn button').nth(i).waitFor();
    if (!i) { await h.bild(s, 'knapp-1-namn'); kolla(await s.locator('.namn button').allInnerTexts().then(t => t.join() === 'Markus,Anna <b>,Lisa'), 'namnen visas och escapas'); }
    await s.locator('.namn button').nth(i).tap(); G.push(s);
  }
  const text = s => s.locator('#knapp').innerText(), visar = (s, t) => tills(async () => (await text(s)).toLowerCase() === t.toLowerCase(), 'knappen visar ' + t);
  for (const s of G) await visar(s, 'Vänta');
  await tills(() => tv.evaluate(() => document.querySelectorAll('.namn .med').length === 3), 'bockar för alla tre');
  kolla(true, 'tv:n bockar av alla tre');
  await h.bild(tv, 'knapp-tv-1-start'); await h.ryms('startvyn'); await h.bild(tf, 'knapp-telefon-1-start');
  await tf.fill('#p2', 'Lisa K'); await tills(async () => (await G[2].locator('#byt').innerText()).startsWith('Lisa K'), 'namnbytet når knappen'); kolla(true, 'byter man namn i spelet följer knappen med');

  console.log('Först på knappen');
  await h.utanFoton(); await h.tryck('[data-act=start]'); await h.vy('plan');
  await tf.evaluate(() => { S.spec = [{}, {}, {}]; S.dbl = [[], [], []]; S.turn = 2; render(); });
  await tills(async () => (await h.tvText()).includes('Markus väljer ruta'), 'Markus väljer');
  await tills(async () => /väljer/i.test(await tv.locator('.stol.svarar .lbl').innerText()), 'Väljer');
  await visar(G[0], 'Din tur att välja!'); await visar(G[1], 'Vänta'); kolla((await G[1].locator('#under').innerText()) === 'Markus väljer fråga.', 'telefonerna visar vems tur det är att välja'); await h.bild(G[0], 'knapp-1-valj');
  await h.tryck('#cell-0-2'); await h.vy('fraga');
  for (const s of G) await visar(s, 'Tryck!');
  const svar = await tf.evaluate(() => curRound().cats[0].q[2][1]);
  const fr = await tf.evaluate(() => curRound().cats[0].q[2][0]); for (const s of G) await tills(async () => (await s.locator('#q').innerText()) === fr, 'frågan på telefonen'); kolla(!sistaLage.includes(JSON.stringify(svar)) && !/"a"/.test(sistaLage), 'telefonerna får frågan men inte svaret'); for (const s of G) kolla(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('under').getBoundingClientRect().bottom <= innerHeight), 'frågan och knappen ryms på telefonen'); await h.bild(G[2], 'knapp-2-liten');
  await h.bild(tv, 'knapp-tv-2-tryck'); await h.ryms('frågan'); await h.bild(G[1], 'knapp-2-tryck'); await h.bild(tf, 'knapp-telefon-2-vantar');
  /* Lisa trycker ett ögonblick efter Anna, ibland innan hennes telefon hunnit få veta det. */
  await Promise.all([G[1].locator('#knapp').dispatchEvent('pointerdown'), vanta(40).then(() => G[2].locator('#knapp').dispatchEvent('pointerdown'))]);
  await visar(G[1], 'Du var först!'); await visar(G[2], 'Du är 2:a'); await visar(G[0], 'Tryck!');
  kolla((await G[0].locator('#under').innerText()) === 'Anna <b> var först. Tryck om du också kan.', 'de andra ser vem som var först och kan ställa sig i kön');
  await tills(async () => (await h.tvText()).includes('Anna <b> var först!'), 'tv:n visar vem');
  kolla(h.lage.timer && h.lage.timer.dur === 10 && !JSON.stringify(h.lage.fraga).includes(JSON.stringify(svar)), 'tio sekunder på sig och svaret syns inte');
  await h.bild(tv, 'knapp-tv-3-forst'); await h.ryms('först'); await h.bild(G[1], 'knapp-3-forst'); await h.bild(tf, 'knapp-telefon-3-forst');

  console.log('Den som svarar visar svaret och dömer på sin telefon');
  const syns = async s => (await s.locator('body').innerText()).toLowerCase().includes(svar.toLowerCase());
  await G[0].locator('#knapp').tap(); await visar(G[0], 'Du är 3:a'); kolla(/Lisa K svarar fel/.test(await G[0].locator('#under').innerText()), 'trean ser vem som är före i kön');
  kolla(!await G[0].locator('#dom').isVisible() && !await G[2].locator('#dom').isVisible() && !await tf.locator('[data-act=dres]').count(), 'bara den som svarar har knappen Visa svaret');
  kolla(await tv.locator('.stol .lbl').allInnerTexts().then(t => t.join().toLowerCase() === '3:a i kön,svarar,2:a i kön'), 'tv:n visar kön'); kolla((await tv.locator('.i-kon').allInnerTexts()).join().replace(/\s+/g, ' ').includes('Lisa K') && await tv.locator('.i-kon').count() === 2, 'kön står stort i frågekortet'); await h.ryms('kön');
  await h.bild(G[1], 'ko-1-forst'); await h.bild(G[2], 'ko-1-tvaa'); await h.bild(tf, 'ko-1-spelet'); await h.bild(tv, 'ko-1-tv');
  await vanta(650); await G[1].locator('#visa').tap(); kolla(/Tryck igen/i.test(await G[1].locator('#visa').innerText()), 'Visa svaret frågar först om svaret är sagt'); await h.bild(G[1], 'ko-1-saker', 100); await vanta(550); kolla(await tf.evaluate(() => !S.open.egen), 'ett tryck visar inget svar'); await G[1].locator('#visa').tap(); await G[1].locator('#ratt').waitFor();
  kolla(await syns(G[1]), 'svaret syns på den telefonen'); await vanta(300);
  kolla(!await syns(G[0]) && !await syns(G[2]) && !await syns(tv) && !await syns(tf), 'men inte på de andras, inte på tv:n och inte i spelet');
  kolla(!h.lage.timer, 'klockan stannar'); await h.ryms('svaret kollas'); await h.bild(G[1], 'ko-2-svaret'); await h.bild(tv, 'ko-2-tv'); await h.bild(tf, 'ko-2-spelet');
  await vanta(650); await G[1].locator('#fel').tap();
  await visar(G[1], 'Spärrad'); await visar(G[2], 'Din tur!'); await visar(G[0], 'Du är 2:a');
  kolla(!await syns(G[1]) && h.lage.timer && h.lage.timer.dur === 10 && h.lage.timer.left > 8 && await tf.evaluate(() => S.scores.join() === '0,' + -halva(val(2)) + ',0'), 'fel svar: halva poängen i minus, och näst snabbast får chansen med ny svarstid');
  kolla(/Fel svar! Nu Lisa K/.test(await h.tvText()), 'tv:n visar vem som får svara nu'); await h.ryms('nästa i kön'); await h.bild(tv, 'ko-3-tv'); await h.bild(G[2], 'ko-3-dintur');
  await h.tryck('#modal [data-act=undo]'); await G[1].locator('#ratt').waitFor(); kolla(await syns(G[1]), 'ett felaktigt Fel går att ångra'); await vanta(650); await G[1].locator('#fel').tap(); await visar(G[2], 'Din tur!');
  await G[2].locator('#visa').evaluate(e => { e.click(); e.click(); }); await vanta(250); kolla(await tf.evaluate(() => !S.open.egen), 'knappen är död ögonblicket den dyker upp, så att ett dubbeltryck inte visar svaret');
  await vanta(500); await h.dubbel(G[2]); await G[2].locator('#ratt').waitFor(); await h.bild(G[2], 'ko-4-liten'); kolla(await G[2].evaluate(() => document.getElementById('ratt').getBoundingClientRect().bottom <= innerHeight), 'Rätt och Fel ryms även på en liten telefon');
  await vanta(650); await G[2].locator('#ratt').tap(); await h.vy('plan');
  kolla(await tf.evaluate(() => S.scores.join() === '0,' + -halva(val(2)) + ',' + val(2) && ans() === 2), 'rätt svar ger poängen, och Lisa väljer nästa ruta');
  await tills(async () => (await h.tvText()).includes(svar), 'svaret på tv:n'); kolla(true, 'när det är avgjort visas svaret på tv:n');
  await tf.evaluate(() => { TVRES = null; S.scores = [0, 0, 0]; S.rf = S.names.map(() => [0, 0]); render(); });

  console.log('Fel svar utan någon i kön öppnar knapparna igen, och minuspoängen är avstängda');
  await tf.evaluate(() => { lsSet('fk-regler', { minus:false }); render(); });
  await h.tryck('#cell-0-1'); await h.vy('fraga'); await visar(G[1], 'Tryck!'); await G[1].locator('#knapp').tap(); await visar(G[1], 'Du var först!');
  await h.visaSvar(); await tf.locator('[data-act=dres]').first().waitFor();
  await tf.locator('[data-act=dres]', { hasText:/fel/i }).first().click();
  await visar(G[1], 'Spärrad'); await visar(G[0], 'Tryck!'); await visar(G[2], 'Tryck!');
  kolla(await tf.evaluate(() => S.scores[1]) === 0, 'fel svar kostar inget när minuspoäng är av');
  await h.bild(tv, 'knapp-tv-4-igen'); await h.ryms('andra försöket'); await h.bild(G[1], 'knapp-4-sparrad');
  await G[1].locator('#knapp').tap({ force:true }); await hamta('/knapp?k=KN4P&s=1&nyckel=' + JSON.parse(sistaLage).nyckel, { method:'POST' }); await vanta(250); kolla(await tf.evaluate(() => S.open.snabb == null), 'den spärrade kan inte trycka');
  await G[2].locator('#knapp').tap(); await visar(G[2], 'Din tur!');
  await tf.locator('[data-act=dres]', { hasText:/rätt/i }).first().click(); await h.vy('plan');
  kolla(await tf.evaluate(() => S.scores.join() === '0,0,' + val(1) && ans() === 2), 'spelet kan döma i stället för telefonen');
  await tf.evaluate(() => { S.scores[2] = val(2); render(); });
  await tills(async () => /Lisa K/.test(await h.tvText()), 'resultatet'); await h.bild(tv, 'knapp-tv-5-ratt', 1500); await h.ryms('resultatet');

  console.log('Ingen vet');
  await tf.evaluate(() => { TVRES = null; render(); }); await h.tryck('#cell-1-0'); await h.vy('fraga'); await visar(G[0], 'Tryck!');
  const id = await tf.evaluate(() => curRound().cats[1].q[0][2]);
  await h.tryck('[data-act=ingen]'); await vanta(450); await h.tryck('[data-act=ingen]'); await h.vy('plan');
  kolla(await tf.evaluate(() => S.scores.join() === '0,0,' + val(2) && ans() === 0), 'ingen poäng, och valet går vidare till Markus');
  kolla(/Ingen fick poängen/i.test(await h.tvText()), 'tv:n visar svaret'); await h.bild(tv, 'knapp-tv-6-ingen');
  await visar(G[0], 'Din tur att välja!');

  console.log('Alla svarar fel, och ångra');
  await tf.evaluate(() => { TVRES = null; render(); }); await h.tryck('#cell-2-0'); await h.vy('fraga');
  for (const i of [0, 1, 2]) { await visar(G[i], 'Tryck!'); await G[i].locator('#knapp').tap(); await visar(G[i], i ? 'Din tur!' : 'Du var först!');
    if (!i) { await h.visaSvar(); }
    await tf.locator('[data-act=dres]', { hasText:/fel/i }).first().click(); }
  await h.vy('plan'); kolla(await tf.evaluate(() => !S.open && S.scores.join() === '0,0,' + val(2)), 'när alla har svarat fel stängs frågan');

  console.log('Bildfråga');
  /* Alla kategorier har inte bilder. */
  await tf.evaluate(() => { const med = k => !!nastaBild(false, k); if (!med(curRound().cats[3].t)) curRound().cats[3].t = kategorier().map(k => k.t).find(k => med(k) && !S.game.rounds.flat().some(x => x.t === k)); TVRES = null; S.spec[S.round] = { '3-1':'bild' }; render(); }); await h.tryck('#cell-3-1');
  await tills(() => h.lage.fraga && h.lage.fraga.bild, 'bilden'); await visar(G[1], 'Tryck!'); await vanta(2500);
  await h.bild(tv, 'knapp-tv-7-bild'); await h.ryms('bildfrågan');
  await G[1].locator('#knapp').tap(); await visar(G[1], 'Du var först!'); await vanta(200);
  const p1 = await tf.evaluate(() => S.open.bild.poang); await vanta(1300);
  kolla(p1 > 0 && await tf.evaluate(() => S.open.bild.poang) === p1, 'bilden och poängen stannar när någon trycker (' + p1 + ')');
  await h.bild(tv, 'knapp-tv-8-bildforst'); await h.ryms('bildfrågan, först');
  await h.visaSvar(); await tf.locator('[data-act=dres]', { hasText:/fel/i }).first().click();
  kolla(await tf.evaluate(() => !S.open.bild.poang && T.left < QSECS), 'fel svar: bilden fortsätter där den var');
  await G[0].locator('#knapp').tap(); await visar(G[0], 'Din tur!');
  const p2 = await tf.evaluate(() => S.open.bild.poang); await tf.locator('[data-act=dres]', { hasText:/rätt/i }).first().click();
  await tills(() => tf.evaluate(p => S.scores[0] === p, p2), 'bildens poäng'); kolla(p2 <= p1, 'nästa får poängen som gäller då (' + p2 + ')');

  console.log('Karta på telefonerna');
  await tf.evaluate(() => { TVRES = null; const k = INBYGGDA.find(f => f.id === 'b-' + hash('plats k-italien')); Object.assign(curRound().cats[5], { t:'Världen' }); curRound().cats[5].q[0] = [k.q, k.a, k.id]; FRAGEFOTO.set(k.id, { fil:'pl-k-italien.webp', foto:'x', lic:'', sida:'https://x' }); render(); }); await h.tryck('#cell-5-0');
  for (const s of G) { await visar(s, 'Tryck!'); await tills(() => s.evaluate(() => { const f = document.getElementById('foto'); return !f.hidden && f.naturalWidth > 100; }), 'kartan'); kolla(await s.evaluate(() => document.getElementById('under').getBoundingClientRect().bottom <= innerHeight + 1), 'kartan, frågan och knappen ryms samtidigt'); }
  await h.bild(G[1], 'knapp-9-karta'); await h.bild(G[2], 'knapp-9-karta-liten'); await tf.evaluate(() => { S.open = null; S.used[S.round].push('5-0'); render(); });

  console.log('Fjärrkontrollen och namnknapparna');
  await tf.evaluate(() => { TVRES = null; render(); }); await h.tryck('#cell-4-0'); await h.vy('fraga'); await visar(G[2], 'Tryck!');
  await tf.locator('[data-act=knapp]', { hasText:'Lisa K' }).click(); await visar(G[2], 'Du var först!'); kolla(true, 'den som styr kan trycka på ett namn i stället');
  await tills(async () => (await h.tvText()).includes('Lisa K var först!'), 'tv'); await h.knapp('ok', 'ok'); await tills(() => h.lage.fraga && h.lage.fraga.a, 'svaret på tv:n'); await h.bild(tv, 'knapp-tv-9-svar'); await h.ryms('svaret på tv:n');
  await h.knapp('ok'); await tills(() => tf.evaluate(() => !S.open), 'dömt med fjärren'); kolla(true, 'fjärrkontrollen kan visa svaret och döma');

  console.log('Avbrott');
  await h.tryck('[data-act=knappqr]'); await tills(async () => /Skanna koden/.test(await h.tvText()), 'QR mitt i spelet'); await h.bild(tv, 'knapp-tv-10-qr'); await h.ryms('QR mitt i spelet'); await h.tryck('[data-act=knappqr]');
  await G[1].reload(); await visar(G[1], 'Vänta'); kolla((await G[1].locator('#byt').innerText()).startsWith('Anna'), 'laddas sidan om minns den vem man är');
  server.stopp(); await visar(G[0], 'Ingen kontakt'); await h.bild(G[0], 'knapp-5-ingen-kontakt'); await server.starta(); await tv.evaluate(() => { knappSkickat = ''; skickaKnappar(); });
  await visar(G[0], 'Vänta'); kolla(true, 'knappen hittar tillbaka när tv-appen startas om');
  for (const s of G) kolla(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1), 'knappsidan ryms utan scroll');

  console.log('Ett helt spel');
  const spel = await tf.evaluate(async () => {
    const t = (act, d = {}) => tryck({ dataset:{ act, tv:'1', ...d } }), sedda = {}, vantat = () => new Promise(r => setTimeout(r, 8));
    delete S.spec; VIEW = null;
    for (let i = 0; i < 900 && S.screen === 'board'; i++) {
      const o = S.open; TVRES = null;
      if (!o) { if (roundDone()) t('next'); else { const f = []; for (let c = 0; c < 6; c++) for (let r = 0; r < 5; r++) if (!isUsed(c, r)) f.push([c, r]); const [c, r] = f[Math.floor(Math.random() * f.length)]; t('cell', { c, r }); } }
      else if (o.phase === 'over' || o.phase === 'dbl') { sedda[o.phase] = 1; if (o.phase === 'over' && !o.over.text) { { const a = overVal(o); t('over', { v:a[Math.floor(Math.random() * a.length)][0] }); } if (S.open && S.open.phase === 'over' && !S.open.over.text) throw new Error('fast i överraskningen ' + JSON.stringify(S.open.over)); } else t('dblgo'); }
      else if (o.phase === 'q') { if (o.barn || o.phase === 'stold') throw new Error('barnfråga eller stöld');
        if (o.bild) sedda.bild = 1;
        if (o.snabb == null) { const k = S.names.map((n, i) => i).filter(i => !(o.sparr || []).includes(i)); if (Math.random() < .2) t('ingen'); else t('knapp', { s:k[Math.floor(Math.random() * k.length)] }); }
        else t('dres', { v:Math.random() < .6 ? '1' : '0' }); }
      else throw new Error('okänt läge ' + o.phase);
      if (i % 5 === 0) await vantat();
    }
    return { skarm:S.screen, sedda, p:S.scores, h:S.used.map(u => u.length) };
  }).catch(e => { throw new Error(e.message + ''); });
  kolla(spel.skarm === 'slut' || spel.skarm === 'end' || spel.skarm !== 'board', 'spelet går att spela till slutet ' + JSON.stringify(spel));
  await visar(G[0], 'Slut'); await h.bild(tv, 'knapp-tv-11-slut'); await h.ryms('slutet');

  console.log('Tillbaka till turas om');
  await tf.evaluate(() => { S.variant = 'tur'; saveS(); render(); }); await visarBort(G[0]);
  async function visarBort(s){ await tills(async () => (await s.locator('#rubrik').innerText()).toLowerCase() === 'väntar på spelet', 'knappen släpper'); }
  kolla(true, 'i Turas om har telefonerna ingen knapp');
  await h.klar();
});
