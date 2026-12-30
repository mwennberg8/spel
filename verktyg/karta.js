/* Bygger tv/karta-data.js ur Natural Earth (länderna ur world-atlas 2.0.2, sjöarna ur sane-topojson 4.0.0).
     npm pack world-atlas@2.0.2 sane-topojson@4.0.0 topojson-client@3.1.0 topojson-simplify@3.0.3
   Packa upp varje paket i en mapp med paketets namn och version, och kör sedan
     node verktyg/karta.js <mappen> */
const fs = require('fs'), path = require('path'), N = path.resolve(process.argv[2]) + '/';
const M=require("module");const o=M._resolveFilename;M._resolveFilename=function(r,...a){return r==="topojson-client"?N+"topojson-client-3.1.0/package/dist/topojson-client.js":o.call(this,r,...a)};
const T = require(N + 'topojson-client-3.1.0/package/dist/topojson-client.js');
const S = require(N + 'topojson-simplify-3.0.3/package/dist/topojson-simplify.js');
const las = f => JSON.parse(fs.readFileSync(N + f));
const kod = n => { let v = n < 0 ? ~(n << 1) : n << 1, s = ''; while (v >= 0x20) { s += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>= 5; } return s + String.fromCharCode(v + 63); };
function linje(p){ let x = 0, y = 0, s = ''; for (const [a, b] of p) { const i = Math.round(a * 100), j = Math.round(b * 100); s += kod(i - x) + kod(j - y); x = i; y = j; } return s; }
let FARGER = null;      /* samma färg i båda kartorna */
function niva(w, minst){
  if (minst) { w = S.presimplify(w); w = S.simplify(w, minst); }
  const f = T.feature(w, w.objects.countries).features, gr = T.neighbors(w.objects.countries.geometries), farg = [];
  gr.map((g, i) => i).sort((a, b) => gr[b].length - gr[a].length).forEach(i => { const t = new Set(gr[i].map(j => farg[j])); let c = i % 5, n = 0; while (t.has(c) && n++ < 5) c = (c + 1) % 5; farg[i] = c; });
  if (FARGER) f.forEach((l, i) => { const c = FARGER.get(l.properties.name); if (c != null) farg[i] = c; }); else FARGER = new Map(f.map((l, i) => [l.properties.name, farg[i]]));
  const ut = [];
  f.forEach((l, i) => { if (!l.geometry || l.properties.name === 'Antarctica') return;
    const ringar = (l.geometry.type === 'Polygon' ? [l.geometry.coordinates] : l.geometry.coordinates).flat().flatMap(r => {
      /* Länder som går över datumlinjen ritas i ett stycke, en gång på var sida av kartan. */
      let d = 0; const hel = r.map((q, k) => { if (k) { const s = q[0] - r[k - 1][0]; if (s > 180) d -= 360; else if (s < -180) d += 360; } return [q[0] + d, q[1]]; }), x = hel.map(q => q[0]), kopior = [hel];
      if (Math.max(...x) > 180.01) kopior.push(hel.map(q => [q[0] - 360, q[1]])); if (Math.min(...x) < -180.01) kopior.push(hel.map(q => [q[0] + 360, q[1]]));
      return kopior;
    }).map(r => { const u = []; r.forEach(p => { const q = [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100], e = u[u.length - 1]; if (!e || e[0] !== q[0] || e[1] !== q[1]) u.push(q); }); return u; }).filter(r => r.length >= 4);
    /* Stora länder delas i bitar, så att bara det som syns ritas. */
    const stor = ringar.filter(r => r.length > 60), sma = ringar.filter(r => r.length <= 60);
    const bit = (r) => ut.push(farg[i] + r.map(linje).join(' '));
    stor.forEach(r => bit([r])); if (sma.length) bit(sma); });
  const yta = s => { let [x0, x1, y0, y1] = [1e9, -1e9, 1e9, -1e9]; avkoda(s.slice(1).split(' ')[0]).forEach(([a, b]) => { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }); return (x1 - x0) * (y1 - y0); };
  return ut.map(s => [yta(s), s]).sort((a, b) => b[0] - a[0]).map(x => x[1]);      /* stora först, så att små länder inne i stora syns */
}
function avkoda(s){ const ut = []; let i = 0, x = 0, y = 0; const t = () => { let r = 0, k = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 0x1f) << k; k += 5; } while (b >= 0x20); return r & 1 ? ~(r >> 1) : r >> 1; }; while (i < s.length) { x += t(); y += t(); ut.push([x, y]); } return ut; }
const sj = las('sane-topojson-4.0.0/package/dist/world_50m.json');
const sjo = T.feature(sj, sj.objects.lakes).features.filter(f => f.geometry).flatMap(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(p => p[0])).filter(r => r.length >= 4).map(linje);
const hog = niva(las('world-atlas-2.0.2/package/countries-50m.json'), 0.0006), lag = niva(las('world-atlas-2.0.2/package/countries-110m.json'), 0);
const text = `/* Världskartan till kartfrågorna (2.36.0), byggd ur Natural Earth (fri att använda) via world-atlas och sane-topojson.
   Varje rad är ett land: färgen 0–4 och sedan gränserna, hundradels grader i Googles polyline-format. grov används
   utzoomat, fin inzoomat. Laddas av tv/karta.js. */
Karta.data(${JSON.stringify({ grov:lag, fin:hog, sjo })});
`;
fs.writeFileSync(path.join(__dirname, '../tv/karta-data.js'), text); console.log(text.length, lag.length, hog.length, sjo.length, require('zlib').gzipSync(text).length);
