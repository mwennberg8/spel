/* Snabbast på knappen: spelet, tv-vyn, tv-appens riktiga server och tre spelares telefoner.
     node tv/test/knapp.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
const cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const ROT = path.resolve(__dirname, '../..'), PORT = 8790, UT = process.argv[2];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fkk-'));
const hamta = (vag, o = {}) => new Promise((j, n) => { const r = http.request({ host:'127.0.0.1', port:PORT, path:vag, ...o }, s => { let t = ''; s.on('data', d => t += d); s.on('end', () => j({ status:s.statusCode, t, h:s.headers })); }); r.on('error', n); r.end(); });

kor(async () => {
  cp.execSync(`javac -nowarn -d ${tmp} ${ROT}/tv/app/src/se/markus/fragekampen/tv/TvServer.java ${ROT}/tv/test/Provserver.java 2>&1`);
  let java, uppe = false, med = '[]', slut = false;
  const starta_java = async () => {
    uppe = false; let buf = '';
    java = cp.spawn('java', ['-cp', tmp, 'Provserver', String(PORT), path.join(ROT, 'tv/knapp.html')], { stdio:['pipe', 'pipe', 'ignore'] });
    java.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const r = buf.slice(0, i); buf = buf.slice(i + 1); if (r.startsWith('PORT')) uppe = r === 'PORT ' + PORT; if (r.startsWith('MED ')) med = r.slice(4); } });
    await tills(() => uppe, 'servern');
  };
  process.on('exit', () => java.kill());      /* även när testet misslyckas */
  await starta_java();
  let sistaLage = '';
  const h = await starta({ fore: async h => {
    await h.tv.exposeFunction('tillKnappar', (n, j) => { sistaLage = j; java.stdin.write(`KNAPPAR ${n} ${j}\n`); });
    await h.tv.addInitScript(p => { window.med = '[]'; Object.assign(window.TvApp, { info:() => JSON.stringify({ ip:'127.0.0.1', port:p, kod:'K7PD', knappkod:'KN4P' }), knappar:(n, j) => window.tillKnappar(n, j), knappsida(h){ window.sida = h.length; }, kopplade:() => window.med }); }, PORT);
  } });
  h.stopp = () => { slut = true; java.kill(); };
  const { tv, tf } = h;
  /* Spelets telefon hämtar trycken från servern, precis som tvLyssna gör. */
  const ORIGIN = { headers:{ Origin:'https://mwennberg8.github.io' } };
  (async () => { let n = -1; while (!slut) { try { const r = JSON.parse((await hamta(`/fjarr?k=K7PD&efter=${n}`, ORIGIN)).t); if (n >= 0) for (const t of r.tryck) await tf.evaluate(x => tvTryck(x), t); n = r.n; } catch(e) { await vanta(100); } } })();
  const mt = setInterval(() => { if (slut) return clearInterval(mt); java.stdin.write('KOPPLADE\n'); tv.evaluate(m => { window.med = m; }, med).catch(() => {}); }, 200);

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
  kolla(await tf.evaluate(() => { const r = document.querySelector('.rules').innerText; return !/Stöld|Joker/.test(r) && /först på sin knapp/.test(r); }), 'reglerna gäller varianten');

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
  await h.tryck('[data-act=start]'); await h.vy('plan');
  await tf.evaluate(() => { S.spec = [{}, {}, {}]; S.dbl = [[], [], []]; S.turn = 2; render(); });
  await tills(async () => (await h.tvText()).includes('Markus väljer ruta'), 'Markus väljer');
  await tills(async () => /väljer/i.test(await tv.locator('.stol.svarar .lbl').innerText()), 'Väljer');
  await h.tryck('#cell-0-2'); await h.vy('fraga');
  for (const s of G) await visar(s, 'Tryck!');
  const svar = await tf.evaluate(() => curRound().cats[0].q[2][1]);
  kolla(!sistaLage.includes(JSON.stringify(svar)) && !/"a"|"q"/.test(sistaLage), 'knapparna får varken frågan eller svaret');
  await h.bild(tv, 'knapp-tv-2-tryck'); await h.ryms('frågan'); await h.bild(G[1], 'knapp-2-tryck'); await h.bild(tf, 'knapp-telefon-2-vantar');
  /* Lisa trycker ett ögonblick efter Anna, ibland innan hennes telefon hunnit få veta det. */
  await Promise.all([G[1].locator('#knapp').dispatchEvent('pointerdown'), vanta(40).then(() => G[2].locator('#knapp').dispatchEvent('pointerdown'))]);
  await visar(G[1], 'Du var först!'); await visar(G[2], 'Vänta'); await visar(G[0], 'Vänta');
  kolla((await G[0].locator('#under').innerText()) === 'Anna <b> var först.', 'de andra ser vem som var först');
  await tills(async () => (await h.tvText()).includes('Anna <b> var först!'), 'tv:n visar vem');
  kolla(h.lage.timer && h.lage.timer.dur === 10 && !JSON.stringify(h.lage.fraga).includes(JSON.stringify(svar)), 'tio sekunder på sig och svaret syns inte');
  await h.bild(tv, 'knapp-tv-3-forst'); await h.ryms('först'); await h.bild(G[1], 'knapp-3-forst'); await h.bild(tf, 'knapp-telefon-3-forst');

  console.log('Fel svar öppnar knapparna igen');
  await h.tryck('[data-act=reveal]'); await vanta(450); await h.tryck('[data-act=reveal]'); await tf.locator('[data-act=dres]').first().waitFor();
  await tf.locator('[data-act=dres]', { hasText:/fel/i }).first().click();
  await visar(G[1], 'Spärrad'); await visar(G[0], 'Tryck!'); await visar(G[2], 'Tryck!');
  kolla(await tf.evaluate(() => S.scores[1]) === 0, 'fel svar kostar inget');
  await h.bild(tv, 'knapp-tv-4-igen'); await h.ryms('andra försöket'); await h.bild(G[1], 'knapp-4-sparrad');
  await G[1].locator('#knapp').tap({ force:true }); await hamta('/knapp?k=KN4P&s=1&nyckel=' + JSON.parse(sistaLage).nyckel, { method:'POST' }); await vanta(250); kolla(await tf.evaluate(() => S.open.snabb == null), 'den spärrade kan inte trycka');
  await G[2].locator('#knapp').tap(); await visar(G[2], 'Du var först!');
  await tf.locator('[data-act=dres]', { hasText:/rätt/i }).first().click(); await h.vy('plan');
  kolla(await tf.evaluate(() => S.scores.join() === '0,0,' + val(2) && ans() === 2), 'rätt svar ger poängen, och Lisa väljer nästa ruta');
  await tills(async () => /Lisa K/.test(await h.tvText()), 'resultatet'); await h.bild(tv, 'knapp-tv-5-ratt', 1500); await h.ryms('resultatet');

  console.log('Ingen vet');
  await tf.evaluate(() => { TVRES = null; render(); }); await h.tryck('#cell-1-0'); await h.vy('fraga'); await visar(G[0], 'Tryck!');
  const id = await tf.evaluate(() => curRound().cats[1].q[0][2]);
  await h.tryck('[data-act=ingen]'); await vanta(450); await h.tryck('[data-act=ingen]'); await h.vy('plan');
  kolla(await tf.evaluate(() => S.scores.join() === '0,0,' + val(2) && ans() === 0), 'ingen poäng, och valet går vidare till Markus');
  kolla(/Ingen fick poängen/i.test(await h.tvText()), 'tv:n visar svaret'); await h.bild(tv, 'knapp-tv-6-ingen');
  await visar(G[0], 'Vänta');

  console.log('Alla svarar fel, och ångra');
  await tf.evaluate(() => { TVRES = null; render(); }); await h.tryck('#cell-2-0'); await h.vy('fraga');
  for (const i of [0, 1, 2]) { await visar(G[i], 'Tryck!'); await G[i].locator('#knapp').tap(); await visar(G[i], 'Du var först!');
    if (!i) { await h.tryck('[data-act=reveal]'); await vanta(450); await h.tryck('[data-act=reveal]'); }
    await tf.locator('[data-act=dres]', { hasText:/fel/i }).first().click(); }
  await h.vy('plan'); kolla(await tf.evaluate(() => !S.open && S.scores.join() === '0,0,' + val(2)), 'när alla har svarat fel stängs frågan');

  console.log('Bildfråga');
  await tf.evaluate(() => { TVRES = null; S.spec[S.round] = { '3-1':'bild' }; render(); }); await h.tryck('#cell-3-1');
  await tills(() => h.lage.fraga && h.lage.fraga.bild, 'bilden'); await visar(G[1], 'Tryck!'); await vanta(2500);
  await h.bild(tv, 'knapp-tv-7-bild'); await h.ryms('bildfrågan');
  await G[1].locator('#knapp').tap(); await visar(G[1], 'Du var först!'); await vanta(200);
  const p1 = await tf.evaluate(() => S.open.bild.poang); await vanta(1300);
  kolla(p1 > 0 && await tf.evaluate(() => S.open.bild.poang) === p1, 'bilden och poängen stannar när någon trycker (' + p1 + ')');
  await h.bild(tv, 'knapp-tv-8-bildforst'); await h.ryms('bildfrågan, först');
  await h.tryck('[data-act=reveal]'); await vanta(450); await h.tryck('[data-act=reveal]'); await tf.locator('[data-act=dres]', { hasText:/fel/i }).first().click();
  kolla(await tf.evaluate(() => !S.open.bild.poang && T.left < QSECS), 'fel svar: bilden fortsätter där den var');
  await G[0].locator('#knapp').tap(); await visar(G[0], 'Du var först!');
  const p2 = await tf.evaluate(() => S.open.bild.poang); await tf.locator('[data-act=dres]', { hasText:/rätt/i }).first().click();
  await tills(() => tf.evaluate(p => S.scores[0] === p, p2), 'bildens poäng'); kolla(p2 <= p1, 'nästa får poängen som gäller då (' + p2 + ')');

  console.log('Fjärrkontrollen och namnknapparna');
  await tf.evaluate(() => { TVRES = null; render(); }); await h.tryck('#cell-4-0'); await h.vy('fraga'); await visar(G[2], 'Tryck!');
  await tf.locator('[data-act=knapp]', { hasText:'Lisa K' }).click(); await visar(G[2], 'Du var först!'); kolla(true, 'den som styr kan trycka på ett namn i stället');
  await tills(async () => (await h.tvText()).includes('Lisa K var först!'), 'tv'); await h.knapp('ok', 'ok'); await vanta(500); await h.knapp('ok'); await tills(() => h.lage.fraga && h.lage.fraga.a, 'svaret på tv:n'); await h.bild(tv, 'knapp-tv-9-svar'); await h.ryms('svaret på tv:n');
  await h.knapp('ok'); await tills(() => tf.evaluate(() => !S.open), 'dömt med fjärren'); kolla(true, 'fjärrkontrollen kan visa svaret och döma');

  console.log('Avbrott');
  await h.tryck('[data-act=knappqr]'); await tills(async () => /Skanna koden/.test(await h.tvText()), 'QR mitt i spelet'); await h.bild(tv, 'knapp-tv-10-qr'); await h.ryms('QR mitt i spelet'); await h.tryck('[data-act=knappqr]');
  await G[1].reload(); await visar(G[1], 'Vänta'); kolla((await G[1].locator('#byt').innerText()).startsWith('Anna'), 'laddas sidan om minns den vem man är');
  java.kill(); await visar(G[0], 'Ingen kontakt'); await h.bild(G[0], 'knapp-5-ingen-kontakt'); await starta_java(); await tv.evaluate(() => { knappSkickat = ''; skickaKnappar(); });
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
