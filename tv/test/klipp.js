/* Ljudfrågorna med en låtsas-Deezer: lottning, förladdning, vem som spelar ljudet, knapparna,
   barn, jokern, avstängt och när Deezer inte går att nå.
     node tv/test/klipp.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta, assert } = require('./hjalp');
/* 30 sekunder svag ton som wav. */
const WAV = (() => { const n = 8000 * 30, b = Buffer.alloc(44 + n); b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40); for (let i = 0; i < n; i++) b[44 + i] = 128 + 20 * Math.sin(i / 3); return b; })();
kor(async () => {
  let nere = false, trasigt = false; const fragade = [];
  const deezer = async sida => {
    await sida.route('https://api.deezer.com/**', r => { if (nere) return r.abort(); const u = new URL(r.request().url()), id = u.pathname.split('/').pop(); fragade.push(+id);
      r.fulfill({ contentType:'text/javascript', body:`${u.searchParams.get('callback')}({"id":${id},"preview":"https://cdnt-preview.dzcdn.net/api/${id}.mp3?hdnea=exp"});try{parent.document.title='kapad';localStorage.setItem('x','kapad')}catch(e){}` }); });
    await sida.route('https://cdnt-preview.dzcdn.net/**', r => trasigt || r.request().url().includes('/utgangen/') ? r.fulfill({ status:403 }) : r.fulfill({ contentType:'audio/wav', body:WAV }));
  };
  const h = await starta({ fore:async h => { await deezer(h.tf); await deezer(h.tv);
    await h.tv.addInitScript(() => { const A = window.Audio; window.ALLA_LJUD = []; window.Audio = function(){ const a = new A(); window.ALLA_LJUD.push(a); return a; }; });
    /* Id:n som inte är ifyllda än får påhittade, så att testet inte beror på listan. */
    await h.tf.route('**/tv/klipplista.js', async r => { const s = await r.fetch(); let n = 900000; r.fulfill({ response:s, body:(await s.text()).replace(/^    \[\d+,/gm, () => `    [${++n},`) }); }); } });
  const { tf, tv, tryck, bild, vy, ryms } = h, tid = s => s.evaluate(() => Klipp.tid()), spelar = s => s.evaluate(() => Klipp.spelar());
  await tryck('[data-act=pbort][data-p="5"]'); await tryck('[data-act=pbort][data-p="4"]');
  for (const [i, n] of ['Markus', 'Anna', 'Lisa', 'Olle'].entries()) await tf.fill('#p' + i, n);
  await tryck('[data-act=start]'); await vy('plan');

  console.log('Lottningen');
  const grupp = await tf.evaluate(() => ['Musik', 'Musik idag', 'Melodifestivalen', 'Film & TV', 'Streaming & serier', 'Sport', 'Natur & vetenskap', '80-talet'].map(k => klippGrupper(k).join('+')));
  assert.deepEqual(grupp, ['musik', 'idag', 'mello', 'film+serie', 'serie', '', '', '']); kolla(true, 'klippen hamnar i musik-, film- och seriekategorierna');
  const lagg = async (turn = 3, extra = {}) => { await tf.evaluate(([turn, extra]) => { S.open = null; TVRES = null; S.used = S.used.map(() => []); S.dbl = S.dbl.map(() => ['5-4']); S.spec = S.dbl.map(() => ({})); S.klipprutor = S.dbl.map(() => ['0-0', '0-2', '1-1', '1-3', '2-0', '2-1']);
    ['Musik', 'Film & TV', 'Sport'].forEach((t, i) => { if (!samma(curRound().cats[i].t, t)) { curRound().cats.forEach((k, j) => { if (j !== i && samma(k.t, t)) k.t = 'Upptagen ' + j; }); curRound().cats[i].t = t; } });
    S.scores = [0, 0, 0, 0]; S.barn = [0, 0, 0, 0]; S.jokerAnv = [false, false, false, false]; S.turn = turn; Object.assign(S, extra); render(); }, [turn, extra]); };
  const lott = await tf.evaluate(() => { const ut = []; for (let i = 0; i < 100; i++) { S.dbl = S.dbl.map(() => pickDoubles()); S.spec = undefined; S.klipprutor = undefined; const c = curRound().cats[0], t = c.t; c.t = 'Musik'; klippruta(0, 0); c.t = t; ut.push(S.klipprutor[0].some(k => S.dbl[0].includes(k) || S.spec[0][k]) || S.klipprutor[0].length > 12 ? 1 : 0); } return ut; });
  kolla(!lott.some(Boolean), 'högst två per kolumn, aldrig på dubbel, överraskning eller bild');
  await lagg(); await tills(() => h.lage.klippen.length === 4, 'fyra klara klipp'); kolla(new Set(h.lage.klippen.map(k => k[0])).size === 4, 'olika klipp i musik och film laddas i förväg, inget i sport');
  kolla(await tf.evaluate(() => document.title !== 'kapad' && !localStorage.getItem('x')), 'Deezers skript kommer inte åt spelet');

  console.log('Med tv, i tur och ordning');
  await tryck('#cell-0-0'); await vy('fraga'); const f = h.lage.fraga; kolla(f.klipp && !('a' in f) && /Vilken artist|Vad heter låten/.test(f.q) && f.poang === 100, 'ljudfråga utan svar, med vanliga poäng');
  await tills(() => spelar(tv), 'ljud från tv:n'); kolla(!await spelar(tf), 'klippet hörs från tv:n och inte från telefonen'); kolla(await tf.evaluate(() => klippStyrka(Object.values(KLIPPID).find(k => k.db > -10).id) < .4 && klippStyrka(Object.values(KLIPPID).find(k => k.db < -25).id) === 1), 'starka klipp spelas svagare'); await vanta(500); kolla(await tid(tv) > .2, 'klippet går framåt');
  await bild(tv, 'klipp-1-tv'); await bild(tf, 'klipp-1-telefon'); await ryms('ljudfrågan');
  await tryck('#tbtn'); await tills(async () => !await spelar(tv), 'paus'); kolla(true, 'pausas klockan tystnar klippet'); const t0 = await tid(tv);
  await tryck('#tbtn'); await tills(() => spelar(tv), 'fortsättning'); kolla(await tid(tv) >= t0, 'och fortsätter där det var');
  await tf.evaluate(() => { T.left = 12; tvSkicka(); }); await vanta(1200); await tryck('[data-act=spelaom]'); await tills(async () => await tid(tv) < .6 && await spelar(tv), 'omstart'); kolla(h.lage.timer.left > 28, 'Spela igen börjar om, med full tid');
  await h.visaSvar(); kolla((await tf.innerText('#modal')).includes('Klippet kommer från Deezer'), 'svaret på telefonen säger låten och varifrån klippet kommer'); await bild(tf, 'klipp-2-svar'); await tryck('[data-act=dres][data-v="1"]');
  await tills(() => h.lage.res, 'resultatet'); await tills(async () => !await spelar(tv), 'tystnad'); kolla((await h.tvText()).includes('Deezer') && await tf.evaluate(() => S.scores[0]) === 100, 'tv:n visar svaret och klippet är tyst'); await bild(tv, 'klipp-3-svar', 900); await ryms('ljudsvaret');
  kolla(await tf.evaluate(id => settKlipp().has(id), f.klipp.id) && !h.lage.klippen.some(k => k[0] === f.klipp.id), 'klippet kommer inte igen');

  console.log('Joker och ny fråga');
  await lagg(); await tills(() => h.lage.klippen.length === 4, 'klipp'); await tryck('#cell-1-1'); await vy('fraga'); const a = h.lage.fraga; kolla(/Vilken film|Vilken tv-serie/.test(a.q), 'filmmusik i filmkategorin');
  await tills(() => h.lage.klippen.length, 'reservklippet'); await tryck('[data-act=joker][data-typ=byt]'); await tills(() => h.lage.fraga.klipp && h.lage.fraga.klipp.id !== a.klipp.id, 'nytt klipp'); kolla(await tf.evaluate(() => S.jokerAnv[0]), 'jokern byter till ett annat klipp'); const id2 = h.lage.fraga.klipp.id;
  await tills(() => tf.evaluate(id => { const k = valjKlipp(1, 1, 'reserv'); return k && k.id !== id && Klipp.url(k.id); }, id2), 'nästa reserv'); await tryck('[data-act=nyfraga]'); await tills(() => h.lage.fraga.klipp && ![a.klipp.id, id2].includes(h.lage.fraga.klipp.id), 'tredje klippet'); kolla(true, 'Redan fått ger ännu ett klipp');
  await tills(() => tf.evaluate(() => S.open.klipp.hors), 'klippet hörs'); await tf.evaluate(() => { S.open.klipp.fel = KLIPPFORSOK; tvTryck({ act:'klippfel', nyckel:tvNyckel(), id:S.open.klipp.id }); }); kolla(/gick inte att spela/i.test(await tf.innerText('#modal')), 'tv:n kan säga till att klippet inte går att spela'); await tryck('[data-act=nyfraga]'); await tills(() => !h.lage.fraga.klipp && h.lage.fraga.q, 'vanlig fråga'); kolla(true, 'då blir det en vanlig fråga');

  /* Markus 2026-12-27: ljudet spelades, men spelet sa att det inte gick och staplarna syntes inte. */
  console.log('Ljudet hörs fast något gick fel på vägen');
  const fel = async () => /gick inte att spela/i.test(await tf.innerText('#modal')), staplar = () => tv.locator('.klipp.gar').count();
  const oppnaKlipp = async () => { await tf.evaluate(() => { KLIPPVAL = {}; lsSet('fk-klipp', []); }); await lagg(); await tills(async () => { const v = await tf.evaluate(() => forladdaKlipp().map(k => k[0]).join()); return v.split(',').length === 4 && v === await tv.evaluate(() => (L.klippen || []).map(k => k[0]).join()); }, 'samma klipp på tv:n'); };
  /* Som när adressen har gått ut innan klippet är laddat: ljudet på tv:n får 403. */
  const gammal = () => tv.evaluate(() => { const id = L.fraga && L.fraga.klipp ? [L.fraga.klipp.id] : L.klippen.map(k => k[0]); ALLA_LJUD.filter(a => a.adr && id.some(i => a.adr.includes('/' + i + '.mp3'))).forEach(a => { a.src = 'https://cdnt-preview.dzcdn.net/utgangen/1.mp3'; a.load(); }); });
  await oppnaKlipp(); await gammal(); await vanta(300); await tryck('#cell-0-0'); await tills(() => spelar(tv), 'ljud trots en gammal adress'); await vanta(500);
  kolla(!await fel() && await staplar() === 1 && await tf.locator('.klipp.gar').count() === 1, 'gick klippet sönder innan rutan öppnades hämtas det på nytt, med animationen kvar');
  await gammal(); await vanta(200); await tills(async () => await spelar(tv) && await tid(tv) > .1, 'ljudet igen'); await vanta(500);
  await tills(() => tf.evaluate(() => S.open.klipp.hors && S.open.klipp.fel === 2), 'andra försöket'); kolla(!await fel() && await staplar() === 1, 'går det sönder medan rutan är öppen också');
  nere = true; await tf.evaluate(() => { const nu = Date.now; Date.now = () => nu() + 10 * 60000; laddaKlippen(); Date.now = nu; render(); }); await vanta(1500);
  kolla(await spelar(tv) && !await fel() && await staplar() === 1, 'går adressen inte att förnya medan klippet hörs syns inget fel'); nere = false;
  trasigt = true; await tf.evaluate(() => { S.open = null; TVRES = null; render(); }); await oppnaKlipp(); await gammal(); await tryck('#cell-0-0'); await tills(fel, 'felmeddelandet'); await tills(async () => !await spelar(tv) && await tv.locator('.klipp').count() === 0, 'tyst tv'); kolla(await fel(), 'ett klipp som verkligen är trasigt säger fortfarande det'); trasigt = false; await vanta(900); kolla(await fel(), 'och det ligger kvar');

  console.log('Barn');
  await tf.evaluate(() => { KLIPPVAL = {}; }); await lagg(3, { barn:[6, 0, 0, 0] }); await tills(() => h.lage.klippen.some(k => 1) , 'barnklipp'); const barn = await tf.evaluate(() => Object.entries(KLIPPVAL).filter(([n]) => n.split('/')[4] === '6').map(([, id]) => KLIPPID[id].barn)); kolla(barn.length && barn.every(x => x && x <= 6), 'ett barn på 6 år får bara klipp som passar: ' + barn);
  await tf.evaluate(() => { const l = Object.values(KLIPPID).filter(k => k.barn && k.barn <= 6).map(k => k.id); lsSet('fk-klipp', l); KLIPPVAL = {}; const k = valjKlipp(1, 1); if (!k) throw new Error('inget klipp'); }); kolla(true, 'är alla barnklipp spelade börjar de om');

  console.log('Utan tv');
  await tf.evaluate(() => { TVK.pa = false; S.variant = 'snabb'; }); await lagg(); await tills(() => tf.evaluate(() => forladdaKlipp().length === 4), 'klipp');
  await tryck('#cell-0-2'); await tills(() => spelar(tf), 'ljud från telefonen'); kolla(await tf.locator('.klipp.gar').count() === 1, 'utan tv hörs klippet från enheten som styr'); await bild(tf, 'klipp-4-snabbast');
  await vanta(700); await tryck('[data-act=knapp][data-s="1"]'); kolla(!await spelar(tf), 'klippet tystnar när någon trycker'); const t1 = await tid(tf);
  await h.visaSvar(); await tryck('[data-act=dres][data-v="0"]'); await tills(() => spelar(tf), 'fortsättning'); const t2 = await tid(tf); kolla(t2 >= t1 && t2 < t1 + 1.5 && await tf.evaluate(() => S.open.sparr.join()) === '1', 'fel svar: klippet fortsätter för de andra');
  await tf.evaluate(() => { T.left = .3; }); await tills(async () => !await spelar(tf), 'tiden ut'); kolla(true, 'klippet tystnar när tiden är slut');
  await tryck('#modal [data-act=undo]'); await tryck('#modal [data-act=undo]'); kolla(await tf.evaluate(() => !!S.open.klipp), 'ångra går bra'); await tf.reload(); await tf.evaluate(() => { dubbelskydd = 0; }); await tills(() => tf.evaluate(() => S.open && S.open.klipp && Klipp.url(S.open.klipp.id)), 'adressen efter omladdning'); kolla(true, 'laddas sidan om hämtas klippet igen');

  console.log('Avstängt och utan nät');
  await lagg(); await tills(() => tf.evaluate(() => forladdaKlipp().length === 4), 'klipp'); await tf.evaluate(() => { lsSet('fk-regler', { klipp:false }); render(); }); await tryck('#cell-0-0'); kolla(await tf.evaluate(() => !S.open.klipp), 'avstängt i inställningarna ger en vanlig fråga');
  await tf.evaluate(() => { lsSet('fk-regler', {}); lsSet('fk-ljud', false); }); await lagg(); await tryck('#cell-0-0'); kolla(await tf.evaluate(() => !S.open.klipp), 'med ljudet av blir det också en vanlig fråga'); await tf.evaluate(() => { lsSet('fk-ljud', true); });
  nere = true; await tf.reload(); await tf.evaluate(() => { dubbelskydd = 0; }); fragade.length = 0; let forsok = 0; tf.on('request', r => { if (r.url().includes('api.deezer.com')) forsok++; }); await lagg(); await vanta(1500); await tryck('#cell-0-0'); kolla(await tf.evaluate(() => !S.open.klipp && !!S.open), 'svarar inte Deezer blir det en vanlig fråga'); kolla(forsok <= 12, 'och spelet slutar fråga en stund (' + forsok + ' försök)');
  nere = false; trasigt = true; await tf.reload(); await tf.evaluate(() => { dubbelskydd = 0; }); await lagg(); await vanta(1200); await tf.evaluate(() => { S.open = { c:0, r:0, phase:'q', klipp:{ id:Object.values(KLIPPID)[0].id, nr:'x', q:'Vilken artist?', a:'ABBA' } }; render(); }); await tills(async () => /gick inte att spela/i.test(await tf.innerText('#modal')), 'felet'); kolla(true, 'ett klipp som inte går att spela säger det');
  await tf.evaluate(() => { S.open = null; INSOPPNA.add('typer'); VIEW = 'installningar'; render(); }); await bild(tf, 'klipp-5-installningar'); kolla(await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && (await tf.innerText('#main')).includes('privat bruk i familjen'), 'inställningen ryms och säger att klippen är för privat bruk');
  await h.klar();
});
