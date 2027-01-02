/* Jämför de hämtade frågorna (hamtat.js) med de inbyggda, och med Markus egna om data.json anges.
     node verktyg/hamta/jamfor.js [data.json]
   data.json är svaret på GET /data från Homey-appen. Körs då på minidatorn: inga namn eller resultat läses eller skrivs ut.
   Skriver bara det som liknar något annat. Det är en lista att läsa igenom, inte ett facit. */
const fs = require('fs'), path = require('path'), vm = require('vm'), ROT = path.join(__dirname, '../..'), H = require('../../hamtat.js');
const html = fs.readFileSync(path.join(ROT, 'index.html'), 'utf8'), rad = (a, b) => html.slice(html.indexOf(a), html.indexOf(b, html.indexOf(a)));
const s = {}; vm.runInNewContext('const NAMNBILD = new Set();\n' + rad('function norm(s)', '\n') + '\n' + rad('const svarNyckel', '\n') + '\n' + rad('const VANLIGA', 'function kategorier').split('/* En ospelad barnfråga')[0] + ';this.lika = sammaSak; this.nyckel = svarNyckel', s);
const nya = [].concat(...Object.values(H.nya).map(l => l.map(x => ({ s:'land', q:x[1], a:x[2], f:x[3] }))), H.barn.map(x => ({ s:'barn', q:x[0], a:x[1], f:'' })), H.narmast.map(x => ({ s:'tal', q:x[2], a:String(x[3]), f:x[5] })), H.vilketar.map(x => ({ s:'år', q:x[2], a:String(x[3]), f:x[4] })),
  H.kartnal.map(x => ({ s:'karta', q:x[2], a:x[3], f:x[6] })), H.flaggor.map(x => ({ s:'flagga', q:'flagga ' + x[1], a:x[1], f:x[4] })), H.bilder.map(x => ({ s:'bild', q:x[2], a:x[3], f:x[6] })));
let gamla;
if (process.argv[2]) { const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); gamla = ((d.data || d).egna || []).map(e => ({ id:e.id, k:e.kat, q:e.q, a:String(e.a) })); }
else {
  const c = vm.createContext({}), kor = t => vm.runInContext(t.replace(/^const /gm, 'var '), c);
  for (const f of ['fragor.js', 'narmast.js', 'kartnal.js', 'tv/bild/platser.js', 'tv/bild/dinosaurier.js']) kor(fs.readFileSync(path.join(ROT, f), 'utf8'));
  for (const n of ['BANK', 'BARN']) { const i = html.indexOf('const ' + n + ' = '); kor(html.slice(i, html.indexOf('\n];', i) + 3)); }
  gamla = [].concat(...c.BANK.map(k => k.q.map(x => ({ k:k.t, q:x[1], a:x[2], f:x[3] }))), ...Object.entries(c.NYA).map(([k, l]) => l.map(x => ({ k, q:x[1], a:x[2], f:x[3] }))), c.BARN.concat(c.NYA_BARN).map(x => ({ k:'barn', q:x[0], a:x[1] })),
    c.NARMAST.map(x => ({ k:'tal', q:x[2], a:String(x[3]), f:x[5] })), c.VILKETAR.map(x => ({ k:'år', q:x[2], a:String(x[3]), f:x[4] })), c.KARTNAL.map(x => ({ k:'karta', q:x[2], a:x[3], f:x[6] })), c.PLATSER.map(x => ({ k:'bild', q:x[2], a:x[3], f:x[6] })));
}
const VANLIG = /^(Vilk|Vad|Hur|Var$|Vem|När|Ungef|Detta|Från|Sätt|Sverige|Europa|Världen|USA$|Den|Det|Stora|Norden|Stock)/;
const namn = t => new Set((t.match(/(?<![\wåäöÅÄÖ])[A-ZÅÄÖ][\wåäöéøÅÄÖ]{3,}/g) || []).filter(w => !VANLIG.test(w)).map(w => w.replace(/s$/, ''))), tal = t => new Set(t.replace(/(\d)\s(?=\d{3})/g, '$1').match(/\d{2,}/g) || []);
let n = 0;
for (const x of nya) { const xn = namn(x.q + ' ' + x.a), xt = tal(x.q + ' ' + x.a);
  for (const g of gamla) {
    const lika = s.lika(x, g), svar = s.nyckel(x.a) === s.nyckel(g.a), flagga = x.s === 'flagga' && /flagg/i.test(g.q) && (g.q + g.a).includes(x.a);
    const alla = g.q + ' ' + g.a + ' ' + (g.f || ''), gemens = [...namn(alla)].filter(w => xn.has(w)), samTal = [...tal(alla)].filter(t => xt.has(t));
    const typ = lika ? 'SAMMA SAK' : flagga ? 'FLAGGA' : x.s === 'flagga' ? '' : (x.s === 'år' || x.s === 'tal') ? samTal.length && gemens.length ? 'SAMMA TAL' : '' : svar && !/\d/.test(x.a) ? 'samma svar' : '';
    if (typ) { n++; console.log(`${typ} | ${x.s}: ${x.q} = ${x.a} | ${g.id || g.k} | ${g.q} = ${g.a}${typ === 'SAMMA TAL' && !samTal.some(t => (g.q + g.a).includes(t)) ? ' (' + g.f + ')' : ''}`); }
  }
}
console.log(`${nya.length} hämtade jämförda med ${gamla.length}, ${n} träffar`);
