/* Spelar ett helt spel i Chromium: telefonvyn skickar till tv-appens riktiga server
   (TvServer.java) och tv-vyn visar det som kommer fram.
     sudo ip addr add 192.168.77.5/32 dev lo      (en påhittad adress på hemnätet)
     TZ=Europe/Stockholm node tv/test/e2e.js [mapp för skärmbilder]
   Telefonsidan körs som https://mwennberg8.github.io från en låtsad publik adress, så
   att Chromes regler för blandat innehåll och lokala nätverk gäller precis som på riktigt. */
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), https = require('https'), cp = require('child_process');
const assert = require('assert');
const ROT = path.resolve(__dirname, '../..'), UT = process.argv[2], TV = process.env.TV_IP || '192.168.77.5';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fk-'));
const vanta = ms => new Promise(r => setTimeout(r, ms));
async function tills(f, vad, ms = 8000){ const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) throw new Error('Väntade förgäves på: ' + vad); await vanta(50); } }
let ok = 0; const kolla = (v, t) => { assert.ok(v, t); ok++; console.log('  ok', t); };

(async () => {
  cp.execSync(`openssl req -x509 -newkey rsa:2048 -nodes -keyout ${tmp}/k.pem -out ${tmp}/c.pem -days 2 -subj /CN=mwennberg8.github.io -addext subjectAltName=DNS:mwennberg8.github.io 2>/dev/null`);
  const typ = { '.html':'text/html', '.js':'text/javascript', '.png':'image/png', '.webp':'image/webp', '.webmanifest':'application/manifest+json' };
  const webb = https.createServer({ key:fs.readFileSync(tmp + '/k.pem'), cert:fs.readFileSync(tmp + '/c.pem') }, (q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'https://x').pathname).replace(/^\/spel\//, '/'); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROT, p); if (!f.startsWith(ROT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type':typ[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(8443, '127.0.0.1');
  cp.execSync(`javac -nowarn -d ${tmp} ${ROT}/tv/app/src/se/markus/fragekampen/tv/TvServer.java ${ROT}/tv/test/Provserver.java 2>&1`);
  let java, lagen = [], tv;
  process.on('exit', () => { if (java) java.kill('SIGKILL'); });      /* annars håller den kvar porten när ett test faller */
  const startaTv = async () => {
    java = cp.spawn('java', ['-cp', tmp, 'Provserver'], { stdio:['pipe', 'pipe', 'ignore'] });
    let buf = '', uppe = false;
    java.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const rad = buf.slice(0, i); buf = buf.slice(i + 1);
      if (rad.startsWith('PORT')) uppe = true;
      if (rad.startsWith('LAGE ')) { const j = rad.slice(5); lagen.push(JSON.parse(j)); if (tv) tv.evaluate(x => window.visaLage(x), j).catch(() => {}); } } });
    await tills(() => uppe, 'servern');
  };
  await startaTv();

  const b = await chromium.launch({ args:['--host-resolver-rules=MAP mwennberg8.github.io 127.0.0.1:8443', '--ip-address-space-overrides=127.0.0.1:8443=public', '--ignore-certificate-errors'], proxy:{ server:process.env.HTTPS_PROXY || 'direct://', bypass:'mwennberg8.github.io,192.168.77.5,127.0.0.1' } });
  const fel = [];
  const tvCtx = await b.newContext({ viewport:{ width:960, height:540 }, deviceScaleFactor:2 });
  tv = await tvCtx.newPage(); tv.on('pageerror', e => fel.push('tv: ' + e.message));
  await tv.exposeFunction('tillServern', j => { java.stdin.write(j + '\n'); });
  await tv.addInitScript(ip => { window.TvApp = { info:() => JSON.stringify({ ip, port:8765, kod:'K7PD' }), senaste:() => '', skicka:j => window.tillServern(j) }; }, TV);
  await tv.goto('https://mwennberg8.github.io/spel/tv/');
  const tfCtx = await b.newContext({ viewport:{ width:360, height:780 }, deviceScaleFactor:2, isMobile:true, hasTouch:true });
  const tf = await tfCtx.newPage(); tf.on('pageerror', e => fel.push('telefon: ' + e.message)); tf.on('dialog', d => d.dismiss());
  const bild = async (sida, namn) => { if (UT) { await vanta(450); await sida.screenshot({ path:path.join(UT, namn + '.png') }); } };
  /* Skriver upp vilka ljud som spelas, och var. */
  const lyssna = sida => sida.addInitScript(() => { window.spelat = []; addEventListener('DOMContentLoaded', () => { if (typeof Ljud !== 'undefined') Ljud.spela = n => { window.spelat.push(n); }; }); });
  await lyssna(tv); await tv.reload(); await lyssna(tf);
  const hort = async (sida, n) => { await tills(() => sida.evaluate(x => window.spelat.includes(x), n), 'ljudet ' + n); await sida.evaluate(() => { window.spelat.length = 0; }); };
  const tvText = () => tv.evaluate(() => document.getElementById('ruta').innerText);
  const tryck = async s => { await tf.locator(s).first().click(); };
  const bred = () => tf.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const visaSvar = async () => { await tryck('[data-act=reveal]'); await tf.locator('[data-act=dres]').first().waitFor(); };
  const senast = () => lagen[lagen.length - 1];
  const tills_vy = v => tills(() => senast() && senast().vy === v && senast(), 'vyn ' + v);
  const inget_svar = (l, a) => !JSON.stringify(l).includes(JSON.stringify(a));

  console.log('Utan behörighet');
  await vanta(600); await bild(tv, 'tv-1-koppla');
  await tf.goto(`https://mwennberg8.github.io/spel/?tv=${TV}-K7PD`);
  if (process.env.UTAN_LNA !== '1') {
    await vanta(1500);
    kolla(lagen.length === 0, 'inget når tv:n innan Chrome har fått tillåtelse');
    await tf.goto('about:blank');      /* annars går det väntande anropet fram när lovet ges */
    await tfCtx.grantPermissions(['local-network-access'], { origin:'https://mwennberg8.github.io' }).catch(e => console.log('  grant:', e.message.split('\n')[0]));
  }
  await tf.goto(`https://mwennberg8.github.io/spel/?tv=${TV}-FEL2`);
  await tills(() => tf.evaluate(() => TVS === 'fel'), 'fel kod');
  const varfor = await tf.evaluate(() => TVFEL);
  kolla(varfor.includes('Koden stämmer inte') && !lagen.length, 'fel kod nekas (' + varfor + ', ' + lagen.length + ' lägen)');

  console.log('Koppla');
  await tf.goto(`https://mwennberg8.github.io/spel/?tv=${TV}-K7PD`);
  await tills(() => tf.evaluate(() => TVS === 'ok'), 'anslutning');
  kolla(!(await tf.evaluate(() => location.search)), 'koden tas bort ur adressen');
  kolla(await tf.evaluate(ip => [tvTolka(ip + '-K7PD'), tvTolka('8.8.8.8-K7PD'), tvTolka('192.168.1.999-K7PD'), tvTolka('192.168.1.5:9000-k7pd').port], TV).then(r => r[0] && !r[1] && !r[2] && r[3] === 9000), 'bara adresser på hemnätet godtas');
  kolla(await tf.evaluate(async ip => { const o = { targetAddressSpace:'local', cache:'no-store' }, u = `http://${ip}:8765/knapp?k=KN4P&s=0`;
    return typeof (await (await fetch(u + '&efter=-1', o)).json()).n === 'number' && (await (await fetch(u + '&nyckel=x', { ...o, method:'POST' })).json()).ok === false; }, TV), 'spelets egen knapp når servern enligt Chromes regler');
  await tryck('[data-act=pbort][data-p="5"]'); await tryck('[data-act=pbort][data-p="4"]');
  await tf.fill('#p0', 'Markus'); await tf.fill('#p1', 'Anna <b>'); await tf.fill('#p2', 'Lisa'); await tf.fill('#p3', 'Olle');
  await tf.selectOption('#alder3', '4');
  await tills(() => senast().spelare.length === 4 && senast().spelare[1].n === 'Anna <b>', 'namnen');
  await bild(tv, 'tv-2-start'); await bild(tf, 'telefon-1-start');
  await tryck('[data-act=start]'); await tills_vy('plan');
  kolla(senast().spelare[0].roll === 'svarar', 'den första i listan börjar'); await tf.evaluate(() => { S.turn = 0; render(); }); await tills(() => senast().spelare[1].roll === 'svarar', 'Annas tur');
  await tills(async () => (await tvText()).includes('Anna <b> väljer ruta'), 'Annas tur på tv:n'); kolla(!(await tvText()).toLowerCase().includes('frågar') && !(await tf.locator('main').innerText()).toLowerCase().includes('frågar'), 'vem som frågar syns inte, namn escapas');
  await bild(tv, 'tv-3-plan'); await bild(tf, 'telefon-2-plan');
  kolla(await bred() <= 0, 'ingen vågrät scroll på 360 px');

  console.log('Fråga, dubbel, fel, stöld');
  await tf.evaluate(() => { S.spec = [{}, {}]; S.klipprutor = [[], []]; S.dbl = [['0-3','1-2'],['0-3','1-2']]; S.used[0] = ['2-0','2-1','4-0']; S.barn = [false, false, false, false]; });      /* stöld finns bara utan barn */
  await tryck('#cell-0-3'); await tills_vy('dubbel');
  await hort(tv, 'dubbel');
  kolla(!senast().fraga.q, 'frågan syns inte på tv:n under Dubbel'); await bild(tv, 'tv-4-dubbel');
  await tryck('[data-act=dblgo]'); let l = await tills_vy('fraga'); await hort(tv, 'fraga');
  let [q, a] = await tf.evaluate(() => S.game.rounds[0][0].q[3]);
  kolla(l.fraga.q === q && inget_svar(l, a), 'tv:n får frågan men inte svaret');
  const kortet = () => tf.locator('#modal').innerText();
  kolla(!(await kortet()).includes('Svar:') && await tf.locator('[data-act=dres]').count() === 0, 'telefonen visar inte svaret direkt'); await bild(tf, 'telefon-3a-dolt');
  await tf.evaluate(() => { S.t = Date.now(); tryck({ dataset:{ act:'reveal' } }); }); kolla(!(await kortet()).includes('Svar:'), 'ett dubbeltryck på rutan visar inte svaret');
  await tf.evaluate(() => { S.t = 0; tryck({ dataset:{ act:'reveal' } }); tryck({ dataset:{ act:'dres', v:'1' } }); }); kolla((await kortet()).includes('Svar:') && await tf.evaluate(() => !!S.open), 'ett dubbeltryck på Visa svaret dömer inte frågan');
  await tryck('#modal [data-act=undo]'); await tf.evaluate(() => { dubbelskydd = 0; });
  await visaSvar(); kolla((await tf.locator('.barahar').innerText()).includes(a), 'ett tryck visar svaret, bara på telefonen');
  await vanta(300); l = senast(); kolla(l.vy === 'fraga' && l.timer.run && inget_svar(l, a), 'tv:n visar fortfarande frågan och klockan går');
  kolla(l.timer.run && l.timer.left > 20, 'klockan går'); await bild(tv, 'tv-5-fraga'); await bild(tf, 'telefon-3-fraga');
  kolla(await bred() <= 0, 'frågekortet ryms på 360 px');
  await tryck('#tbtn'); await tills(() => !senast().timer.run, 'paus');
  const s1 = await tv.innerText('#sek'); await vanta(1300); kolla(s1 === await tv.innerText('#sek'), 'paus stannar klockan på tv:n');
  await tryck('#tbtn'); await tills(() => senast().timer.run, 'fortsätt'); await vanta(1300); kolla(s1 !== await tv.innerText('#sek'), 'och den går igen');
  await tryck('[data-act=joker][data-typ=halva]'); await tills(() => senast().fraga.ledtrad, 'jokern'); {
    const led = senast().fraga.ledtrad, ren = a.replace(/\s*\([^)]*\)/g, '').trim(), bokst = [...ren].filter(x => /[\p{L}\p{N}]/u.test(x)).length;
    kolla([...led].every((x, i) => x === '_' || x === [...ren][i]) && [...led].filter(x => x === '_').length === Math.ceil(bokst / 2) && !('a' in senast().fraga), 'jokern visar hälften av bokstäverna: ' + led); }
  await bild(tf, 'telefon-3c-joker'); await bild(tv, 'tv-6-joker');
  await tryck('[data-act=dres][data-v="0"]'); l = await tills_vy('stold'); await hort(tv, 'stold');
  kolla(inget_svar(l, a) && l.fraga.tjuv === 'Lisa' && l.fraga.halva === 400, 'stölden visas utan svar'); await bild(tv, 'tv-7-stold');
  kolla((await tf.locator('.barahar').innerText()).includes(a), 'telefonen har kvar svaret vid stöld');
  await tryck('[data-act=stold][data-v="1"]'); l = await tills_vy('plan'); await hort(tv, 'ratt'); await vanta(5500);
  kolla((await tv.evaluate(() => spelat.length)) === 0, 'samma ljud spelas inte igen vid nästa sändning');
  kolla((await tf.evaluate(() => spelat.length)) === 0, 'telefonen är tyst när tv:n är kopplad');
  kolla(l.res.a === a && l.res.rubrik === 'Stöld! +400 till Lisa', 'svaret kommer på tv:n när frågan är avgjord');
  await tills(async () => (await tvText()).includes(a), 'svaret på tv:n'); await bild(tv, 'tv-8-svar'); await bild(tf, 'telefon-4-svar');
  await tryck('[data-act=tvplan]'); await tills(() => !senast().res, 'tillbaka'); await tills(async () => !(await tv.$(".svar")), 'spelplanen');
  kolla(true, 'knappen Visa spelplanen fungerar');
  await tryck('#tools [data-act=undo]'); await tills_vy('stold'); await tryck('#modal [data-act=stold][data-v="0"]'); await tills_vy('plan'); await hort(tv, 'fel');
  kolla(senast().res.ratt === false && senast().spelare[2].p === 0, 'ångra följer med till tv:n');

  console.log('Svaret försvinner av sig självt');
  await tills(async () => (await tvText()).includes(a), 'svaret efter stölden'); await tills(async () => !(await tv.$('.svar')), 'att svaret försvinner', 17000); kolla(true, 'efter 15 sekunder');

  console.log('Barnfråga');
  await tf.evaluate(() => { S.barn = [false, false, false, true]; S.turn = 3; render(); });
  await tf.evaluate(() => { const c = [...document.querySelectorAll('.cell:not(.used)')].find(x => !isDbl(+x.dataset.c, +x.dataset.r)); c.click(); }); await tills_vy('fraga');
  kolla(await tf.evaluate(() => !arBarn(ans()) && !arBarn(tjuv()) && !stoldGar()), 'ingen stöld när ett barn är med, inte ens mellan vuxna'); await visaSvar(); await tryck('[data-act=dres][data-v="0"]'); await tills_vy('plan');
  while (await tf.evaluate(() => !arBarn(ans()))) { await tf.evaluate(() => { const c = [...document.querySelectorAll('.cell:not(.used)')].find(x => !isDbl(+x.dataset.c, +x.dataset.r)); c.click(); }); await tills_vy('fraga'); await visaSvar(); await tryck('[data-act=dres][data-v="1"]'); await tills_vy('plan'); }
  await tf.evaluate(() => document.querySelector('.cell:not(.used)').click()); l = await tills_vy('fraga');
  a = await tf.evaluate(() => S.open.barn.a); kolla(l.fraga.barn && !('a' in l.fraga), 'barnfrågan visas utan svar'); await bild(tv, 'tv-9-barn');
  await visaSvar(); await tryck('[data-act=dres][data-v="0"]'); await tills_vy('plan'); kolla(true, 'fel svar på en barnfråga stänger den');

  console.log('Tv:n försvinner och kommer tillbaka');
  await tf.evaluate(() => { const c = [...document.querySelectorAll('.cell:not(.used)')].find(x => !isDbl(+x.dataset.c, +x.dataset.r)); c.click(); }); await tills_vy('fraga');
  await tf.evaluate(() => { T.left = 5.6; tvSkicka(); }); await hort(tv, 'tick'); await hort(tv, 'tidslut'); kolla(true, 'klockan tickar och tutar på tv:n');
  await tryck('#tbtn');
  java.kill(); await tills(() => tf.evaluate(() => TVS === 'fel'), 'att telefonen märker det', 25000);
  kolla(await tf.locator('[data-act=reveal]').count() === 1, 'spelet går vidare utan tv, med Visa svaret'); await bild(tf, 'telefon-5-borta');
  lagen = []; await startaTv(); await tills(() => tf.evaluate(() => TVS === 'ok'), 'återanslutning', 15000);
  kolla(senast().vy === 'fraga', 'samma fråga är tillbaka på tv:n'); await visaSvar();
  await tryck('[data-act=dres][data-v="1"]'); await tills_vy('plan');

  console.log('Vinnaren');
  await tf.evaluate(() => { S.round = 1; S.used[1] = []; for (let c = 0; c < 6; c++) for (let r = 0; r < 5; r++) S.used[1].push(c + '-' + r); S.scores = [1400, 2600, -200, 900]; TVRES = null; render(); });
  await tills(() => senast().plan && senast().plan.klar, 'omgången klar'); kolla((await tvText()).toLowerCase().includes('vem vann?'), 'sista omgången är klar'); await bild(tv, 'tv-10-klar'); await bild(tf, 'telefon-5b-klar');
  await tryck('main [data-act=next]'); await tills_vy('slut'); await hort(tv, 'vinst');
  kolla((await tvText()).includes('Vinner med 2600 poäng') && senast().spelare[1].p === 2600, 'mest poäng vinner direkt, utan final'); await vanta(800); await bild(tv, 'tv-14-slut'); await bild(tf, 'telefon-5c-slut');
  kolla(await tf.evaluate(() => D.resultat.length === 1 && D.resultat[0].rader[1].poang === 2600), 'resultatet sparas i statistiken');
  kolla(await tv.locator('#konfetti i').count() > 20, 'konfetti');
  await tryck('[data-act=undo]'); await tills_vy('plan'); kolla(await tf.evaluate(() => !D.resultat.length) && await tv.locator('#konfetti i').count() === 0, 'ångra tar tillbaka vinsten');
  await tryck('main [data-act=next]'); await tills_vy('slut');
  await tryck('[data-act=again]'); await tills_vy('plan'); kolla(senast().spelare[0].roll === 'svarar', 'nytt spel med tv: den första i listan börjar');

  console.log('Fjärrkontrollen');
  const knapp = async (...n) => { for (const x of n) { await tv.evaluate(y => window.knapp(y), x); await vanta(60); } };
  const mal = () => tv.evaluate(() => { const c = [...document.querySelectorAll('.cell')].findIndex(x => x.classList.contains('mal')); return c < 0 ? null : [c % 6, Math.floor(c / 6)]; });
  await tills(() => tf.evaluate(() => tvFjarr === true && tvLyssnar), 'att telefonen lyssnar');
  await tf.evaluate(() => { S.spec = [{}, {}]; S.klipprutor = [[], []]; S.dbl = [['5-4','4-4'],['5-4','4-4']]; S.barn = [false, false, false, false]; S.used[0] = ['1-0', '0-1']; render(); }); await tills(() => senast().plan.tagna.length === 2, 'rutorna');
  kolla(!(await mal()), 'ingen markering förrän någon rör fjärrkontrollen');
  await knapp('hoger'); assert.deepEqual(await mal(), [0, 0]); await knapp('hoger'); assert.deepEqual(await mal(), [2, 0]); await knapp('vanster', 'ned'); assert.deepEqual(await mal(), [0, 2]); kolla(true, 'pilarna hoppar över tagna rutor');
  await bild(tv, 'fjarr-1-plan');
  let t0 = Date.now(); await knapp('ok'); l = await tills_vy('fraga'); kolla(Date.now() - t0 < 1000, 'OK öppnar rutan på ' + (Date.now() - t0) + ' ms'); a = await tf.evaluate(() => S.game.rounds[0][0].q[2][1]);
  await vanta(100); await bild(tv, 'fjarr-2-fraga'); await tf.evaluate(() => { dubbelskydd = 1e6; S.t = Date.now(); render(); }); await vanta(150); await knapp('ok'); await vanta(200); kolla(!('a' in senast().fraga), 'dubbeltryck på fjärren visar inte svaret'); await tf.evaluate(() => { dubbelskydd = 0; }); await knapp('ok');
  await tills(() => senast().fraga.a === a, 'svaret med fjärrkontrollen'); kolla((await tvText()).includes(a) && !senast().timer, 'ett tryck visar svaret på tv:n och stannar klockan'); await bild(tv, 'fjarr-3-svar'); await bild(tf, 'fjarr-telefon');
  await knapp('hoger', 'ok'); await tills_vy('plan'); kolla(senast().res.ratt === false, 'Fel ger ingen stöld när svaret redan har visats');
  await knapp('ok'); await tills(async () => (await tvText()).includes('väljer ruta'), 'spelplanen'); kolla(true, 'OK stänger svaret');
  const fore = await tf.evaluate(() => S.t); await tv.evaluate(() => app.skicka(JSON.stringify({ act:'cell', c:3, r:3, nyckel:'gammal' }))); await tv.evaluate(() => app.skicka(JSON.stringify({ act:'reset', nyckel:L.nyckel }))); await vanta(500);
  kolla(await tf.evaluate(() => S.t) === fore, 'gamla och otillåtna tryck kastas');
  await knapp('ok'); await tills_vy('fraga'); await knapp('paus'); await tills(() => !senast().timer.run, 'paus'); await knapp('hoger', 'hoger', 'ok'); await vanta(450); await knapp('ok'); await tills(() => senast().fraga.ledtrad, 'jokern'); kolla(true, 'paus och joker'); await bild(tv, 'fjarr-4-joker');
  await tryck('[data-act=reveal]'); await tryck('[data-act=dres][data-v="0"]'); await tills_vy('stold'); await vanta(100); await bild(tv, 'fjarr-5-stold');
  await knapp('ok'); await tills(() => senast().fraga.a, 'svaret vid stöld'); await knapp('ok'); await tills_vy('plan'); kolla(senast().res.rubrik.startsWith('Stöld!'), 'stöld med fjärrkontrollen');
  await tf.evaluate(() => { S.round = 1; S.used[1] = Array.from({ length:30 }, (_, i) => (i % 6) + '-' + Math.floor(i / 6)); TVRES = null; render(); }); await tills(() => senast().plan.klar, 'klar'); await vanta(100); await bild(tv, 'fjarr-6-klar');
  await knapp('ok'); await tills_vy('slut'); await vanta(900); await bild(tv, 'fjarr-7-slut'); await knapp('ok'); await vanta(450); await knapp('ok'); await tills_vy('plan'); kolla(senast().spelare.every(s => s.p === 0), 'visa vinnaren och spela igen');

  console.log('Koppla från');
  await tryck('#ikoner [data-v=tv]'); await bild(tf, 'telefon-6-tv'); await tryck('[data-act=tvbort]'); await tills(() => senast().vy === 'vanta', 'frånkoppling');
  await tills(async () => (await tvText()).includes('Koppla telefonen'), 'QR-koden igen'); const n = lagen.length; await vanta(5500);
  kolla(lagen.length === n, 'inget skickas efter frånkoppling'); await bild(tf, 'telefon-7-anslut'); kolla(await bred() <= 0, 'tv-sidan ryms på 360 px');

  java.kill(); await b.close(); webb.close();
  assert.deepStrictEqual(fel, []);
  console.log(`\nAlla ${ok} kontroller gick igenom (TZ=${process.env.TZ || 'standard'})`);
  process.exit(0);
})().catch(e => { console.error('\nMISSLYCKADES:', e.message); process.exit(1); });
