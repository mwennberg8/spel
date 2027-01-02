/* Frågebanken: påfyllningen i fragor.js, dubblettgrupperna och att allt får plats. */
const { starta, kolla, tills, vanta } = require('./hjalp.js'), HAMTAT = require('../../hamtat.js');
(async () => {
  const h = await starta(), { tf } = h;
  const e = (f, a) => tf.evaluate(f, a);

  /* ----- Bankens innehåll ----- */
  const r = await e(() => {
    /* spelarfotona har samma id hos vuxna och barn */
    const ids = INBYGGDA.concat(BARNINB.filter(f => !FRAGEFOTO.has(f.id))).map(f => f.id), per = {}, samma = [];
    INBYGGDA.forEach(f => { (per[f.kat] = per[f.kat] || [0,0,0,0,0])[f.niva - 1]++; });
    for (let i = 0; i < INBYGGDA.length; i++) for (let j = i + 1; j < INBYGGDA.length; j++) if (!BORTTAGNA.has(INBYGGDA[i].id) && !BORTTAGNA.has(INBYGGDA[j].id) && sammaSak(INBYGGDA[i], INBYGGDA[j])) samma.push(INBYGGDA[i].q + ' / ' + INBYGGDA[j].q);
    const kanda = new Set(ids), sedda = new Set(), dubbla = [];
    LIKA.forEach(g => g.split(' ').forEach(id => { if (sedda.has(id)) dubbla.push(id); sedda.add(id); }));
    return { foton:[SPELARE.length + PLATSER.length + LOGGOR.length + FLAGGOR.length + POKEMON.length + DINOSAURIER.length, SPELARE.filter(s => s[3]).length + PLATSER.filter(p => p[5]).length + LOGGOR.filter(l => l[5]).length + FLAGGOR.filter(f => f[3]).length + POKEMON.filter(p => p[3]).length + DINOSAURIER.filter(d => d[4]).length], antal:INBYGGDA.length, barn:BARNINB.length, dubbelId:ids.length - new Set(ids).size, per, samma, dubbla,
      okanda:[...sedda].filter(id => !id.startsWith('e-') && !kanda.has(id)), korta:LIKA.filter(g => g.split(' ').length < 2),
      trasiga:INBYGGDA.filter(f => !f.q || !f.a || !f.fakta || f.kat.length > 40 || f.fakta.length > 400 || !(f.niva >= 1 && f.niva <= 5)).map(f => f.q),
      avslojar:INBYGGDA.filter(f => svarNyckel(f.a).length > 3 && !/: .+, .+ eller .+\?$/.test(f.q) && (' ' + norm(f.q) + ' ').includes(' ' + svarNyckel(f.a) + ' ')).map(f => f.q),
      barnUtan:[...new Set(INBYGGDA.map(f => f.kat))].filter(k => BARNINB.filter(b => samma2(b.tema, k)).length < 5),
      leg:LEG['0-0'] === INBYGGDA[0].id && LEG['17-9'] === INBYGGDA[179].id };
    function samma2(a, b){ return norm(a) === norm(b); }
  });
  console.log(`  ${r.antal} vuxenfrågor, ${r.barn} barnfrågor, ${Object.keys(r.per).length} kategorier`);
  kolla(r.antal === 2080 + 464 + 36 + r.foton[0] + Object.values(HAMTAT.nya).flat().length && r.barn === 989 + 305 + 40 + r.foton[1] + HAMTAT.barn.length, 'alla frågor laddas');
  kolla(!r.dubbelId, 'inga dubbla id');
  const l = await e(() => { const p = pool(), id = new Set(INBYGGDA.map(f => f.id)), niva = {}; p.forEach(f => { (niva[f.kat] = niva[f.kat] || [0,0,0,0,0])[f.niva - 1]++; });
    D.egna.push({ id:'e-prov', kat:'Djur', niva:5, q:'Provfråga?', a:'Ja' }); NIVAFOR.set('e-prov', 1); const egen = pool().find(f => f.id === 'e-prov').niva; D.egna.pop(); NIVAFOR.delete('e-prov');
    return { okanda:[...FORLATTA, ...NIVAFOR.keys()].filter(x => !x.startsWith('e-') && !id.has(x)), kvar:p.filter(f => FORLATTA.has(f.id)).length, mu:p.some(f => /säger "mu"/.test(f.q)), barn:barnPool().length, niva, egen, bada:[...FORLATTA].filter(x => NIVAFOR.has(x)) }; });
  kolla(!l.okanda.length && !l.kvar && !l.mu && !l.bada.length, 'barnsliga frågor kommer inte på spelplanen ' + l.okanda + l.bada);
  kolla(l.barn > 450, 'barnen har kvar sina frågor'); kolla(l.egen === 1, 'en egen fråga kan få en ny nivå');
  kolla(Object.values(l.niva).every(n => n[0] + n[1] >= 4), 'det finns lätta frågor kvar i varje kategori ' + JSON.stringify(Object.entries(l.niva).filter(([, n]) => n[0] + n[1] < 6)));
  kolla(!r.trasiga.length, 'alla har nivå, svar och fakta ' + r.trasiga);
  kolla(!r.avslojar.length, 'ingen fråga avslöjar sitt svar ' + r.avslojar.join(' | '));
  kolla(Object.values(r.per).every(n => n.every(x => x >= 2)), 'minst två frågor per nivå i varje kategori');
  kolla(!r.samma.length, 'ingen inbyggd fråga säger samma sak som en annan ' + r.samma.join(' | '));
  kolla(!r.dubbla.length && !r.okanda.length && !r.korta.length, 'dubblettgrupperna är hela ' + r.dubbla + r.okanda + r.korta);
  kolla(r.leg, 'de gamla platsnumren pekar på samma frågor');
  console.log('  färre än fem barnfrågor:', r.barnUtan.join(', ') || 'ingen');

  /* ----- Dubbletter i spel ----- */
  const [inb, e1, e2] = ['b-1pd3qt7', 'e-1qncz9v', 'e-yurnnh'];
  await e(([e1, e2]) => { D.spelade.clear(); D.slangda.clear(); D.egna = [
    { id:e1, kat:'Streaming & serier', niva:1, q:'Test ett?', a:'Squid Game' }, { id:e2, kat:'Streaming & serier', niva:2, q:'Test två?', a:'Squid Game' },
    { id:'e-or1rek', kat:'Bilar', niva:1, q:'Test tre?', a:'Audi' }, { id:'e-nl2ptz', kat:'Bilar', niva:1, q:'Test fyra?', a:'Audi' },
    { id:'e-1dwl7vf', kat:'Bilar', niva:3, q:'Fel fråga?', a:'Fel' }, { id:'e-egen', kat:'Bilar', niva:3, q:'Egen fråga?', a:'Rätt' }]; }, [e1, e2]);
  const med = () => e(() => pool().map(f => f.id));
  let m = await med();
  kolla(m.includes(inb) && !m.includes(e1) && !m.includes(e2), 'bara den inbyggda i gruppen är med');
  kolla(m.includes('e-or1rek') && !m.includes('e-nl2ptz'), 'bara den första av två egna är med');
  kolla(!m.includes('e-1dwl7vf') && m.includes('e-egen'), 'frågan med fel svar är borta, den egna finns kvar');
  const fore = await e(() => ospeladeTotalt());
  await e(id => markeraSpelad(id), e2);
  kolla(await e(id => arSpelad(id), inb) && await e(() => ospeladeTotalt()) === fore - 1, 'är en variant spelad räknas frågan som spelad');
  await e(() => slangFraga('e-or1rek'));
  m = await med();
  kolla(!m.includes('e-nl2ptz'), 'slängs en variant kommer ingen annan variant fram');

  /* ----- Nya frågor från Gemini jämförs med de som finns ----- */
  const lik = (a, b) => e(([a, b]) => sammaSak({ q:a[0], a:a[1] }, { q:b[0], a:b[1] }), [a, b]);
  kolla(await lik(['Vilken sydkoreansk serie på Netflix handlar om dödliga barnlekar?', 'Squid Game'], ['Vad heter Netflix sydkoreanska succé om dödliga lekar?', 'Squid Game']), 'omformulering känns igen');
  kolla(await lik(['Vilket företag gör ChatGPT?', 'OpenAI'], ['Vad heter chattjänsten från OpenAI?', 'ChatGPT']), 'omvänd fråga känns igen');
  kolla(await lik(['Vilket svenskt spelföretag skapade Minecraft?', 'Mojang'], ['Vilket är företaget bakom Minecraft?', 'Mojang'])
    && await lik(['Vilket svenskt spelföretag skapade Minecraft?', 'Mojang'], ['Vilket spel ligger företaget Mojang bakom?', 'Minecraft']), 'företaget bakom Minecraft frågas bara en gång');
  kolla(!await lik(['Vilket svenskt spel skapades av Markus Persson?', 'Minecraft'], ['I vilket spel ska man akta sig för creepers?', 'Minecraft'])
    && !await lik(['Vilket svenskt spelföretag skapade Minecraft?', 'Mojang'], ['Vad heter det gröna monstret i Minecraft?', 'Creeper']), 'andra frågor om Minecraft får vara med');
  kolla(!await lik(['Vilket land vann fotbolls-EM 2004?', 'Grekland'], ['Vilket land kommer fetaosten från?', 'Grekland']), 'olika frågor med samma svar får vara kvar');

  /* ----- Femtio spel: aldrig två varianter av samma fråga, och allt är ospelat ----- */
  const spel = await e(() => { D.egna = []; D.slangda.clear(); D.spelade.clear(); let fel = 0, upprep = 0, antal = 0;
    for (let i = 0; i < 9; i++) { const g = buildGame(2); if (g.recycled) break; antal++; const ids = g.rounds.flat().flatMap(k => k.q.map(x => x[2]));
      if (new Set(ids).size !== 60) fel++; ids.forEach(id => { if (arSpelad(id)) upprep++; }); ids.forEach(id => D.spelade.add(id)); }
    return { fel, upprep, antal }; });
  console.log('  ', JSON.stringify(spel));
  kolla(!spel.fel && !spel.upprep && spel.antal === 9, 'nio spel i rad utan en enda upprepning');

  /* ----- Allt får plats: varje kategorinamn, längsta frågan, svaret och faktan ----- */
  await e(() => { D.spelade.clear(); lsSet('fk-regler', { over:false, bild:false }); S = fresh(['Anna', 'Bo', 'Cissi'], 2); S.screen = 'board'; S.dbl = S.dbl.map(() => []); render(); });
  const kats = Object.keys(r.per);
  for (let i = 0; i < kats.length; i += 6) {
    await e(ks => { S.game.rounds[S.round].forEach((k, j) => { if (ks[j]) k.t = ks[j]; }); saveS(); render(); }, kats.slice(i, i + 6));
    await vanta(150); await h.ryms('kategorierna ' + (i + 1) + '–' + Math.min(kats.length, i + 6));
    if (i >= 30) await h.bild(h.tv, 'kategorier-tv-' + i), await h.bild(tf, 'kategorier-telefon-' + i);
  }
  for (const vad of ['q', 'a', 'fakta']) {
    await e(vad => { const f = INBYGGDA.slice(260).reduce((x, y) => y[vad].length > x[vad].length ? y : x);
      S.open = null; S.used[S.round] = []; const k = S.game.rounds[S.round][0]; k.t = f.kat; k.q[0] = [f.q, f.a, f.id]; saveS(); render(); }, vad);
    await h.tryck('[data-act="cell"]:not([disabled])'); await h.vy('fraga').catch(() => {}); await vanta(200); await h.ryms('längsta ' + vad);
    await h.tryck('[data-act="reveal"]').catch(() => {}); await vanta(200); await h.ryms('längsta ' + vad + ' med svaret');
    await h.bild(tf, 'langst-' + vad);
  }
  const dolda = () => { VIEW = 'bank'; render(); return +(document.body.innerText.match(/(\d+) frågor är dolda/) || [])[1]; }, utan = await e(dolda);
  await e(() => { D.egna = [{ id:'e-or1rek', kat:'Bilar', niva:1, q:'Test tre?', a:'Audi' }, { id:'e-nl2ptz', kat:'Bilar', niva:1, q:'Test fyra?', a:'Audi' }]; S.open = null; VIEW = 'bank'; render(); });
  kolla(utan > 0 && await e(dolda) === utan + 1, 'Frågebanken säger hur många som är dolda, och räknar en dubblett');
  kolla(await e(() => document.documentElement.scrollWidth <= innerWidth), 'Frågebanken ryms på 360 px'); await h.bild(tf, 'bank');
  await h.klar();
})().catch(x => { console.error(x); process.exit(1); });
