/* Jämför de inbyggda frågorna med Markus egna, med spelets egen sammaSak().
     node verktyg/dubbletter.js data.json gammal-fragor.js
   Bara frågor som inte finns i den gamla fragor.js jämförs. data.json är svaret på GET /data från
   Homey-appen. Körs på minidatorn i Gottskär: inga namn eller resultat läses eller skrivs ut. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROT = path.join(__dirname, '..'), [, , fil, gammal] = process.argv;
const nya = f => { const c = {}; vm.runInNewContext(fs.readFileSync(f, 'utf8') + ';this.ut = Object.entries(NYA).flatMap(([k, l]) => l.map(x => ({ kat:k, q:x[1], a:x[2] })))', c); return c.ut; };
const html = fs.readFileSync(path.join(ROT, 'index.html'), 'utf8'), rad = (a, b) => html.slice(html.indexOf(a), html.indexOf(b, html.indexOf(a)));
const c = {}; vm.runInNewContext(rad('function norm(s)', '\n') + '\n' + rad('const svarNyckel', 'function kategorier').split('/* En ospelad barnfråga')[0] + ';this.lika = sammaSak; this.nyckel = svarNyckel', c);
const forr = new Set(nya(gammal).map(f => f.q)), kolla = nya(path.join(ROT, 'fragor.js')).filter(f => !forr.has(f.q));
const d = JSON.parse(fs.readFileSync(fil, 'utf8')), egna = ((d.data || d).egna || []).filter(f => !/^Barn/.test(f.kat));
let n = 0;
for (const f of kolla) for (const e of egna) { const s = c.lika(f, e); if (s || c.nyckel(f.a) === c.nyckel(e.a)) { n++; console.log(`${s ? 'SAMMA SAK' : 'samma svar'} | ${f.q} = ${f.a} | ${e.id} | ${e.q}`); } }
console.log(`${kolla.length} nya frågor jämförda med ${egna.length} egna, ${n} träffar`);
