/* Räknar ospelade frågor per kategori, precis som spelet gör, utan webbläsare.
     node verktyg/ospelade.js data.json [gräns]
   data.json är svaret på GET /data från Homey-appen. Körs på minidatorn i Gottskär, så att spelarnas
   namn och resultat stannar där: skriptet skriver bara ut antal, och Markus egna frågor i de
   kategorier som behöver fyllas på (för att nya frågor inte ska bli dubbletter). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROT = path.join(__dirname, '..'), [, , fil, grans = 20] = process.argv;
/* En låtsaswebbläsare som svarar sig själv på allt. Spelets egen kod räknar. */
const tomt = new Proxy(function(){}, { get:(t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function*(){} : k === 'then' ? undefined : k === 'length' ? 0 : tomt, set:() => true, apply:() => tomt, construct:() => tomt, has:() => true });
const ls = {}, spar = { getItem:k => k in ls ? ls[k] : null, setItem:(k, v) => { ls[k] = String(v); }, removeItem:k => { delete ls[k]; } };
const sand = { document:tomt, localStorage:spar, sessionStorage:spar, navigator:tomt, location:{ href:'', search:'', hash:'', origin:'', host:'', hostname:'', pathname:'/' }, history:tomt, console:{ log(){}, warn(){}, error(){} }, setTimeout:() => 0, setInterval:() => 0, clearTimeout(){}, clearInterval(){}, requestAnimationFrame:() => 0, cancelAnimationFrame(){}, addEventListener(){}, removeEventListener(){}, matchMedia:() => tomt, fetch:() => new Promise(() => {}), crypto:require('crypto').webcrypto, URL, URLSearchParams, AbortController, TextEncoder, TextDecoder, Image:tomt, Audio:tomt };
sand.window = sand.self = sand.globalThis = sand;
/* Ingenting ritas: låtsaswebbläsaren klarar inte kartan (2.36.0). */
const html = fs.readFileSync(path.join(ROT, 'index.html'), 'utf8');
const kod = [...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m => m[1] ? fs.readFileSync(path.join(ROT, m[1]), 'utf8') : m[2]).join('\n;\n');
const d = JSON.parse(fs.readFileSync(fil, 'utf8')), raa = d.data || d;
sand.UT = null; sand.RAA = { spelade:raa.spelade || [], slangda:raa.slangda || [], egna:raa.egna || [] };
vm.runInNewContext(kod.replace('function ritaResten(){', 'function ritaResten(){ return;') + `
;D.spelade = new Set(RAA.spelade); D.slangda = new Set(RAA.slangda); D.egna = RAA.egna;
UT = { antal:[D.spelade.size, D.slangda.size, D.egna.length],
  vuxna:kategorier().map(k => ({ t:k.t, alla:k.fr.length, kvar:ospelade(k), niva:[1, 2, 3, 4, 5].map(n => k.fr.filter(f => f.niva === n && !arSpelad(f.id)).length) })),
  barn:barnKategorier(), egna:D.egna.map(f => ({ kat:f.kat, q:f.q, a:f.a, barn:arBarnKat(f.kat) })) };
function barnKategorier(){ const m = {}; barnPool().forEach(f => { const x = m[f.tema] = m[f.tema] || { alla:0, kvar:0, grupp:[0, 0, 0, 0, 0] }; x.alla++; if (!arSpelad(f.id)) { x.kvar++; x.grupp[(f.niva || 1) - 1]++; } }); return m; }
`, sand);
const u = sand.UT, laga = new Set(u.vuxna.filter(k => k.kvar <= +grans).map(k => k.t));
console.log(`spelade ${u.antal[0]}, slängda ${u.antal[1]}, egna ${u.antal[2]}`);
console.log('VUXNA: kategori | ospelade av alla | ospelade per nivå 1–5'); u.vuxna.sort((a, b) => a.kvar - b.kvar).forEach(k => console.log(`${k.kvar <= +grans ? '*' : ' '} ${k.t} | ${k.kvar} av ${k.alla} | ${k.niva.join(' ')}`));
console.log('BARN: kategori | ospelade av alla | per åldersgrupp'); Object.entries(u.barn).sort((a, b) => a[1].kvar - b[1].kvar).forEach(([t, x]) => console.log(`  ${t} | ${x.kvar} av ${x.alla} | ${x.grupp.join(' ')}`));
console.log(`EGNA FRÅGOR i kategorier med högst ${grans} ospelade`); u.egna.filter(f => !f.barn && laga.has(f.kat)).forEach(f => console.log(`${f.kat} | ${f.q} | ${f.a}`));
