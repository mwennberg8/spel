/* Två enheter och samma Homey: plattan ska inte ställa det som telefonen redan har ställt. Med en låtsas-Homey.
     node tv/test/synk.js */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta({ koppla:false }), { b, tf } = h, H = { spelade:[], spel:null, spelT:0 };
  let borta = false, trog = 0;
  const homey = async sida => { await sida.route('**/api/app/com.mawe.fragekampen/**', async r => {
    if (borta) return r.abort(); const vag = new URL(r.request().url()).pathname.split('/').pop(), k = r.request().postDataJSON(); if (trog) await vanta(trog);
    if (vag === 'data') return r.fulfill({ json:{ spelade:H.spelade, slangda:[], egna:[], resultat:[], spelare:['Markus', 'Anna'], spel:H.spel, spelT:H.spelT } });
    if (vag === 'spelade') H.spelade = [...new Set(H.spelade.concat(k.ids))]; if (vag === 'spel') { H.spel = k.spel; H.spelT = k.t; } if (vag === 'nollstall') H.spelade = k.behall || [];
    return r.fulfill({ json:{ ok:true } }); }); await sida.route(/deezer\.com|dzcdn\.net/, r => r.abort()); };
  const cred = () => localStorage.setItem('homeycred_v1', JSON.stringify({ token:'t', homeyId:'x' }));
  await homey(tf);
  await tf.evaluate(() => { lsSet('fk-media', ['n-gammal']); lsSet('fk-klipp', [Object.values(KLIPPID)[0].id]); lsSet('fk-bilder', ['ko.webp']); }); await tf.evaluate(cred); await tf.reload();
  await tills(() => H.spelade.includes('n-gammal') && H.spelade.includes('ko.webp') && H.spelade.some(x => x.startsWith('l-')), 'telefonens minne i Homey'); kolla(true, 'telefonen lämnar det den redan har visat till Homey');

  const ny = async fore => { const c = await b.newContext({ viewport:{ width:1280, height:752 }, serviceWorkers:'block' }), s = await c.newPage(); s.on('pageerror', e => { if (!/sandboxed/.test(e.message)) h.fel.push(e.message); }); await homey(s); await s.addInitScript(cred); if (fore) await s.addInitScript(fore); await s.goto(h.bas + 'index.html'); return s; };
  /* Telefonen har spelat nästan allt i alla kategorier. */
  H.spelade = H.spelade.concat(await tf.evaluate(() => kategorier().flatMap(k => shuffle(k.fr.slice()).slice(0, k.fr.length - 7).map(f => f.id))));
  H.spelade = H.spelade.concat(await tf.evaluate(() => KARTFRAGOR.slice(1).map(f => f.id))); H.spel = null; H.spelT = 0;
  const om = s => s.evaluate(l => { const p = new Set(l); return S.game.rounds.flat().flatMap(k => k.q).filter(x => [x[2]].concat(LIKGRUPP.get(x[2]) || []).some(i => p.has(i))).length; }, H.spelade);

  borta = true; const p = await ny(); await vanta(300); const fore = await om(p); borta = false; await p.evaluate(() => pull()); await vanta(200);
  kolla(fore > 15, `utan svar från Homey hade plattan ${fore} gamla frågor i spelet`);
  await p.locator('[data-act=start]').click(); kolla(await om(p) === 0, 'när spelet startar är alla nya');
  const m = await p.evaluate(() => ({ karta:KARTFRAGOR.filter(f => !lsGet('fk-media', []).includes(f.id)).length, bild:settBild().has('ko.webp') || lsGet('fk-bilder', []).includes('ko.webp'), klipp:settKlipp().size, typ:[...settKlipp()].every(i => KLIPPID[i] && KLIPPID[i].id === i) }));
  kolla(m.karta === 1 && m.bild && m.klipp === 1 && m.typ, 'plattan vet vilka kartor, bilder och klipp som har varit');

  trog = 900; H.spel = null; H.spelT = 0; const q = await ny(); await q.locator('[data-act=start]').click(); const f2 = await om(q); await q.locator('#cell-0-0').click(); const oppen = await q.evaluate(() => fragaI(S.open)[2]);
  await tills(() => q.evaluate(() => HSTAT === 'ok'), 'Homey'); trog = 0; const kvar = await q.evaluate(l => { const p = new Set(l); return S.game.rounds.flat().flatMap((k, i) => k.q.map((x, r) => [i, r, x[2]])).filter(([i, r, id]) => !(i === 0 && r === 0) && [id].concat(LIKGRUPP.get(id) || []).some(x => p.has(x))).length; }, H.spelade);
  kolla(f2 > 15 && kvar === 0 && await q.evaluate(() => fragaI(S.open)[2]) === oppen, 'svarar Homey först efter start byts de orörda rutorna, men inte frågan som är framme');
  await tills(() => q.evaluate(() => !OUT.length), 'utkorgen'); const n = H.spelade.length; await q.evaluate(() => { minnsMedia('n-ny'); markeraBild({ fil:'katt.webp' }); markeraKlipp(Object.values(KLIPPID)[5].id); });
  await tills(() => H.spelade.includes('n-ny') && H.spelade.includes('katt.webp') && H.spelade.length >= n + 3, 'nya'); kolla(true, 'det som visas på plattan delas direkt');
  await h.klar();
});
