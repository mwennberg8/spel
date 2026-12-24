/* Långa texter och åtta spelare: inget i tv-vyn får sticka ut utanför bilden.
     node tv/test/ryms.js [mapp för skärmbilder] */
const { chromium } = require('playwright');
const path = require('path'), assert = require('assert');
const UT = process.argv[2], vanta = ms => new Promise(r => setTimeout(r, ms));
let ok = 0; const kolla = (v, t) => { assert.ok(v, t); ok++; console.log('  ok', t); };
(async () => {
  const b = await chromium.launch(), fel = [];
  const tv = await (await b.newContext({ viewport:{ width:960, height:540 }, deviceScaleFactor:2 })).newPage();
  tv.on('pageerror', e => fel.push(e.message));
  const bild = async (sida, namn) => { if (UT) await sida.screenshot({ path:path.join(UT, namn + '.png') }); };
  await tv.goto('file://' + path.resolve(__dirname, '../index.html')); await tv.evaluate(() => document.fonts.ready);
  const lang = 'Vilket svenskt ord för en person som gärna och ofta pratar om väderleken blev, enligt en helt påhittad undersökning från i fjol, det mest använda bland sommargäster längs hela västkusten och i Stockholms skärgård?';
  const sp = Array.from({ length:8 }, (_, i) => ({ n:'Maximilian-Karl ' + i, p:12500 - i * 900, ratt:9, roll:i === 1 ? 'svarar' : i === 0 ? 'fragar' : '', joker:i % 2 === 0 }));
  const F = 'Fakta som är ungefär så lång som den får vara. '.repeat(8).slice(0, 380), svar = 'Ett ganska långt svar med flera led, bland annat det här och det där';
  const t = { dur:30, left:12, run:false }, fr = { kat:'Naturvetenskap & teknik', poang:2000, dubbel:true, svarar:sp[1].n, fragar:sp[0].n, q:lang, barn:true, bordet:true, tjuv:sp[2].n, halva:1000 };
  const plan = { kat:['Samhällskunskap', 'Naturvetenskap & teknik', 'Tv-serier & streaming', 'Internationella kändisar', 'Mat & dryck', 'Datorspelshistoria'], varden:[400, 800, 1200, 1600, 2000], tagna:['0-0'], klar:false };
  const bas = { v:1, jul:true, rundor:4, omgang:'Omgång 4', spelare:sp, timer:null };
  for (const [namn, x] of Object.entries({ start:{ vy:'start' }, plan:{ vy:'plan', plan }, dubbel:{ vy:'dubbel', fraga:fr }, fraga:{ vy:'fraga', fraga:fr, timer:t }, stold:{ vy:'stold', fraga:fr },
    resultat:{ vy:'plan', plan, res:{ id:'x', sek:60, kat:fr.kat, q:lang, a:svar, fakta:F, rubrik:'Rätt! +2000 till ' + sp[1].n, ratt:true } }, satsa:{ vy:'satsa', final:{ kat:fr.kat } },
    finalfraga:{ vy:'finalfraga', timer:t, final:{ kat:fr.kat, q:lang, barn:{ vem:'Maximilian-Karl 1, Maximilian-Karl 2', q:'Vilket djur säger mu och ger oss mjölk på morgonen?' } } },
    finalsvar:{ vy:'finalsvar', final:{ kat:fr.kat, q:lang, a:svar, fakta:F, satsat:sp.map(() => 12500), res:sp.map((s, i) => i % 2 === 0), barn:{ vem:'Maximilian-Karl 1, Maximilian-Karl 2', q:'Vilket djur säger mu och ger oss mjölk på morgonen?', a:'Kon' } } }, slut:{ vy:'slut' } })) {
    await tv.evaluate(y => window.visaLage(y), Object.assign({}, bas, x)); await vanta(400);
    const ute = await tv.evaluate(() => { const r = document.getElementById('ruta').getBoundingClientRect(), pad = parseFloat(getComputedStyle(document.getElementById('ruta')).paddingBottom), ut = [];
      document.querySelectorAll('#ruta *').forEach(e => { const b = e.getBoundingClientRect(); if (b.bottom > r.bottom - pad + 1.5 || b.right > r.right - pad + 1.5 || b.top < r.top) ut.push(e.className); });
      document.querySelectorAll('.kort,.kat,.mitt,.panel').forEach(e => { if (e.scrollHeight > e.clientHeight + 2) ut.push('spill:' + e.className); });
      return ut; });
    await bild(tv, 'langt-' + namn);
    if (ute.length) { fel.push(namn + ' ryms inte: ' + ute.join(' | ')); console.log('  FEL', namn, ute.join(' | ')); } else kolla(true, namn);
  }

  await b.close(); assert.deepStrictEqual(fel, []);
  console.log(`\nAllt ryms, ${ok} vyer`);
})().catch(e => { console.error('\nMISSLYCKADES:', e.message); process.exit(1); });
