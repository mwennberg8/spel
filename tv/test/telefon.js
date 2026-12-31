/* Allt ska rymmas utan att rulla på deltagarnas telefoner, i alla lägen: knapp.html (padda) och tv/knapp.html (tv).
   Sidorna får sina lägen direkt, utan server.
     node tv/test/telefon.js [mapp för skärmbilder] */
const { starta, kor, kolla, vanta } = require('./hjalp.js');
const STORLEKAR = [[360, 560], [360, 640], [390, 664], [412, 780], [320, 568]];
const N8 = ['Markus', 'Anna', 'Lisa', 'Olle', 'Karin', 'Per-Erik', 'Gunilla', 'Alexander den store'], N4 = N8.slice(0, 4);
const KORT = 'Vad är det på bilden?', LANG = 'Vilken svensk uppfinnare fick patent på den moderna blixtlåskonstruktionen efter att ha arbetat i flera år med att förbättra en tidigare modell från Chicago?';
const FAKTA = 'Gideon Sundbäck föddes i Småland och utvandrade till USA. Han fick patent på konstruktionen 1917, och den används nästan oförändrad än i dag i kläder och väskor.', ORT = 'Llanfairpwllgwyngyll i Wales';

kor(async () => {
  const h = await starta({ koppla:false }), { b } = h, missar = [];
  const lagen = (nat, namn) => {
    const s = namn.map((n, i) => ({ n, p:[300, -1100, 12400, 0][i % 4], farg:'' })), bas = { spelare:s, vy:'plan', oppen:false, nyckel:'x', forst:null, sparr:[], ute:[], ko:[], egen:false, svar:null, fran:1, valjer:-1, timer:null, start:false, slut:false, fraga:null, oppnar:0, tid:Date.now() };
    const bild = nat ? { fil:'01.webp', skarp:true, varde:300, poang:0, left:20, dur:30 } : h.bas + 'tv/bild/01.webp', timer = nat ? { dur:30, left:20, run:false } : null;
    const fr = (q, med) => ({ kat:'Vetenskap & uppfinningar', poang:300, dubbel:true, q, bild:med ? bild : null, se:'' }), f = (o, q, med) => Object.assign({}, bas, { vy:'fraga', oppen:true, timer, fraga:fr(q, med) }, o), narm = (typ, o) => ({ typ, fran:1800, till:2026, enhet:typ === 'narm' ? 'kilometer i timmen' : '', start:'varlden', svarat:[], las:null, slut:false, karta:h.bas + 'tv/karta.js', ...o });
    const nf = (typ, med, o) => { const x = f({ oppen:true }, typ === 'karta' ? 'Var i världen är bilden tagen?' : LANG.slice(0, 120), med); x.fraga.narm = narm(typ, o); return x; };
    const svar = { a:ORT, fakta:FAKTA, plus:300, minus:150 }, km = s.map((x, i) => ({ n:x.n, v:`${(i + 1) * 812} km`, i, km:(i + 1) * 812, t:9000000 + i * 5760 * 40 + i * 300, vann:!i, p:i ? 0 : 300 }));
    const valj = { kat:['Loggor & varumärken', 'Vetenskap & uppfinningar', 'Fotboll', 'Världen', 'Sverige runt', 'Böcker'], varden:[400, 800, 1200, 1600, 2000], tagna:['0-1'], n:0 };
    const res = (o, x) => Object.assign({}, bas, { res:Object.assign({ rubrik:'Rätt! +300 till Markus', q:LANG, a:ORT, fakta:FAKTA, bild:'', foto:'', lic:'', karta:null }, o) }, x);
    const ut = { start:Object.assign({}, bas, { vy:'start', start:true }), väntar:Object.assign({}, bas, { valjer:1 }), väljer:Object.assign({}, bas, { valjer:0, valj, oppen:nat }), fråga:f({}, LANG), bildfråga:f({}, KORT, true), 'lång bildfråga':f({}, LANG, true), 'var först':f({ forst:0 }, LANG, true), kön:f({ forst:1, ko:[0] }, LANG, true),
      dömer:f({ forst:0, oppen:false, egen:true, svar }, LANG), 'dömer bild':f({ forst:0, oppen:false, egen:true, svar }, KORT, true), spärrad:f({ sparr:[0], ute:[0] }, LANG, true), närmast:nf('narm'), år:nf('ar'), karta:nf('karta'), 'karta med bild':nf('karta', true), 'karta satt':nf('karta', true, { svarat:[0] }), slut:Object.assign({}, bas, { vy:'slut', slut:true, text:'Grattis Markus!' }) };
    if (nat) Object.assign(ut, { svar:res(), 'svar med bild':res({ bild:'01.webp', foto:'Någon Fotograf', lic:'CC BY-SA 4.0' }), 'svar närmast':res({}, { narmlista:km.map(x => ({ n:x.n, v:x.v, vann:x.vann, p:x.p })) }), 'svar karta':res({ q:'Var i världen är bilden tagen?', karta:{ plats:[53.2, -4.2], namn:ORT }, bild:'01.webp', foto:'Någon Fotograf', lic:'CC BY-SA 4.0' }, { narmlista:km }), 'svar och väljer':res({}, { valjer:0, valj, oppen:true }) });
    return ut;
  };
  await Promise.all([true, false].flatMap(nat => STORLEKAR.map(async ([w, hojd]) => {
    const c = await b.newContext({ viewport:{ width:w, height:hojd }, deviceScaleFactor:2, isMobile:true, hasTouch:true, serviceWorkers:'block' }), s = await c.newPage(); s.on('pageerror', e => h.fel.push(e.message));
    await s.route(/\/knapp[/?]/, () => {}); await s.goto(h.bas + (nat ? 'knapp.html#127.0.0.1:9/abcdefgh23' : 'tv/knapp.html?k=KN4P')); await s.evaluate(() => { varv++; });
    for (const namn of [N4, N8]) for (const [k, l] of Object.entries(lagen(nat, namn))) {
      if (namn === N8 && !/start|väntar|slut|svar|kön|satt/.test(k)) continue;
      const m = await s.evaluate(async ([l, nat, n]) => {
        kontakt = 'ok'; jag = { i:0, n:l.spelare[0].n, antal:n }; gissning = null; tryckt = 0; lage = l; if (nat) ritaKort(); rita(); if (l.valj) { valNar = 0; } window.scrollTo(0, 0);
        const karta = l.fraga && l.fraga.narm && l.fraga.narm.typ === 'karta' && !l.fraga.narm.svarat.length;
        for (let i = 0; i < 40; i++) { const img = document.getElementById('foto'), c = document.getElementById('bildc'); if ((!karta || document.querySelector('#kartval canvas')) && (!img || img.hidden || img.complete) && (!c || c.height > 150)) break; await new Promise(f => setTimeout(f, 40)); }
        await new Promise(f => setTimeout(f, 60)); const d = document.documentElement; return { rull:d.scrollHeight - innerHeight, bred:Math.ceil(Math.max(0, ...[...document.querySelectorAll('main *')].filter(e => e.offsetWidth && !e.closest('#kartval,.kartres')).map(e => e.getBoundingClientRect().right - innerWidth))) };
      }, [l, nat, namn.length]);
      const rad = `${nat ? 'padda' : 'tv'} ${w} × ${hojd}, ${namn.length} spelare, ${k}`; if (process.argv[2]) await s.screenshot({ path:require('path').join(process.argv[2], rad.replace(/ × /, 'x').replace(/[ ,]+/g, '-') + '.png') });
      if (m.rull > 0 || m.bred > 0) missar.push(`${rad}: rullar ${m.rull}${m.bred > 0 ? ', för bred ' + m.bred : ''}`);
    }
    if (!missar.some(x => x.includes(`${nat ? 'padda' : 'tv'} ${w} × ${hojd}`))) kolla(true, `${nat ? 'padda' : 'tv'} ${w} × ${hojd}: allt ryms`);
  })));
  if (missar.length) console.log(missar.sort().join('\n')); kolla(!missar.length, 'alla vyer ryms på alla telefoner');
  await h.klar();
});
