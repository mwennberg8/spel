/* Jämför de inbyggda frågorna med Markus egna, med spelets egen sammaSak().
     node verktyg/dubbletter.js data.json gammal-fragor.js [gammal-narmast.js]
   Med den tredje filen jämförs även nya Närmast vinner: samma tal i svaret och minst ett ord gemensamt.
   Bara frågor som inte finns i den gamla fragor.js jämförs. data.json är svaret på GET /data från
   Homey-appen. Körs på minidatorn i Gottskär: inga namn eller resultat läses eller skrivs ut. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROT = path.join(__dirname, '..'), [, , fil, gammal, gammalN] = process.argv;
const nya = f => { const c = {}; vm.runInNewContext(fs.readFileSync(f, 'utf8') + ';this.ut = Object.entries(NYA).flatMap(([k, l]) => l.map(x => ({ kat:k, q:x[1], a:x[2] })))', c); return c.ut; };
const html = fs.readFileSync(path.join(ROT, 'index.html'), 'utf8'), rad = (a, b) => html.slice(html.indexOf(a), html.indexOf(b, html.indexOf(a)));
const c = {}; vm.runInNewContext(rad('function norm(s)', '\n') + '\n' + rad('const svarNyckel', 'function kategorier').split('/* En ospelad barnfråga')[0] + ';this.lika = sammaSak; this.nyckel = svarNyckel', c);
const forr = new Set(nya(gammal).map(f => f.q)), kolla = nya(path.join(ROT, 'fragor.js')).filter(f => !forr.has(f.q));
const d = JSON.parse(fs.readFileSync(fil, 'utf8')), egna = ((d.data || d).egna || []).filter(f => !/^Barn/.test(f.kat));
let n = 0;
for (const f of kolla) for (const e of egna) { const s = c.lika(f, e); if (s || c.nyckel(f.a) === c.nyckel(e.a)) { n++; console.log(`${s ? 'SAMMA SAK' : 'samma svar'} | ${f.q} = ${f.a} | ${e.id} | ${e.q}`); } }
console.log(`${kolla.length} nya frågor jämförda med ${egna.length} egna, ${n} träffar`);
if (gammalN) {
  const tal = f => { const c = {}; vm.runInNewContext(fs.readFileSync(f, 'utf8') + ';this.ut = NARMAST.map(x => ({ q:x[2], a:String(x[3]) }))', c); return c.ut; };
  const ord = t => new Set((t.toLowerCase().match(/[a-zåäöé]{5,}/g) || []).filter(o => !/^(många|ungefär|vilke[nt]|centimeter|meter|heter|kallas|vanlig|världens|finns)$/.test(o)));
  const fd = new Set(tal(gammalN).map(f => f.q)), nn = tal(path.join(ROT, 'narmast.js')).filter(f => !fd.has(f.q)); let m = 0;
  for (const f of nn) for (const e of egna) { const o = ord(f.q), g = [...ord(e.q + ' ' + e.a)].filter(x => o.has(x)), samma = (String(e.a).replace(/(\d)\s(?=\d{3})/g, '$1').match(/\d+/g) || []).includes(f.a);
    if ((samma && g.length) || g.length > 2) { m++; console.log(`NÄRMAST ${samma ? 'samma tal' : 'lika ord'} | ${f.q} = ${f.a} | ${e.id} | ${e.q} = ${e.a}`); } }
  console.log(`${nn.length} nya Närmast vinner jämförda, ${m} träffar`);
}
