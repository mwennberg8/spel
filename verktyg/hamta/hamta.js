/* Hämtar och faktakollar frågor till Frågekampen (2.47.0). Körs på minidatorn i Gottskär, för Wikipedia släpper inte fram molnet.
     node verktyg/hamta/hamta.js [--bilder] [--bara huvudstad,tal]
   Ämnena och frågornas ordalydelse står i amnen.js. Svaret hämtas från Wikidata och måste stämma med minst en källa till:
   Wikipedia eller landslistan bakom REST Countries. Faktaraden är skriven för hand, och orden i fältet bevis måste stå nära varandra i artikeln på
   Wikipedia. Det som inte går ihop kommer inte med, utan hamnar i rapporten med skälet.
   Skriver hamtat.js i repots rot och verktyg/hamta/rapport.txt. Allt som hämtas sparas i verktyg/hamta/cache (inte i git), så en
   omkörning frågar bara efter det som saknas. Ta bort mappen för att hämta allt på nytt. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROT = path.join(__dirname, '../..'), CACHE = path.join(__dirname, 'cache');
const AGENT = 'quiz-fetch/1.0', vanta = ms => new Promise(r => setTimeout(r, ms));
let sist = 0, hamtade = 0;
/* En förfrågan i taget, högst två i sekunden. Säger servern att vi ska vänta gör vi det. */
async function hamta(adr, binar){
  const fil = path.join(CACHE, crypto.createHash('sha1').update(adr).digest('hex').slice(0, 20));
  if (fs.existsSync(fil)) return binar ? fs.readFileSync(fil) : JSON.parse(fs.readFileSync(fil, 'utf8'));
  for (let n = 0; n < 6; n++) {
    await vanta(Math.max(0, sist + 500 - Date.now())); sist = Date.now();
    let r; try { r = await fetch(adr, { headers:{ 'User-Agent':AGENT } }); } catch (e) { await vanta(3000); continue; }
    if (r.status === 429 || r.status >= 500) { await vanta(Math.min(120, +r.headers.get('retry-after') || 10 * (n + 1)) * 1000); continue; }
    if (!r.ok) throw new Error(`${r.status} från ${adr.slice(0, 120)}`);
    const b = Buffer.from(await r.arrayBuffer()); if (!binar) JSON.parse(b.toString('utf8'));
    fs.mkdirSync(CACHE, { recursive:true }); fs.writeFileSync(fil, b); hamtade++;
    return binar ? b : JSON.parse(b.toString('utf8'));
  }
  throw new Error('inget svar från ' + adr.slice(0, 120));
}
const api = (vard, p) => hamta(`https://${vard}/w/api.php?` + new URLSearchParams({ format:'json', formatversion:'2', ...p }));
const delar = (l, n) => l.length ? [l.slice(0, n), ...delar(l.slice(n), n)] : [];

/* ----- Källorna ----- */
/* Wikidata: artikelns titel på engelska Wikipedia -> posten. Omdirigeringar löses av Wikipedia först. */
async function wikidata(titlar){
  const qid = new Map(), ut = new Map();
  for (const d of delar(titlar, 50)) {
    const q = (await api('en.wikipedia.org', { action:'query', prop:'pageprops', ppprop:'wikibase_item', redirects:'1', titles:d.join('|') })).query;
    const vidare = new Map([...(q.normalized || []), ...(q.redirects || [])].map(x => [x.from, x.to]));
    for (const t of d) { let m = t; for (let i = 0; i < 4 && vidare.has(m); i++) m = vidare.get(m); const s = q.pages.find(x => x.title === m); if (s && s.pageprops) qid.set(t, s.pageprops.wikibase_item); }
  }
  const poster = await entiteter([...new Set(qid.values())]);
  for (const [t, q] of qid) ut.set(t, poster.get(q));
  return ut;
}
async function entiteter(ids, antal = 50){
  const ut = new Map();
  for (const d of delar(ids, antal)) for (const [q, e] of Object.entries((await api('www.wikidata.org', { action:'wbgetentities', ids:d.join('|'), props:'claims|labels|sitelinks', languages:'sv|en|mul', sitefilter:'enwiki|svwiki' })).entities || {})) ut.set(q, e);
  /* Wikidata kortar av svaret när det blir för stort. Det som saknas hämtas i mindre delar. */
  const kvar = ids.filter(q => !ut.has(q));
  if (kvar.length && antal > 1) for (const [q, e] of await entiteter(kvar, Math.ceil(antal / 5))) ut.set(q, e);
  else if (kvar.length) console.error('Wikidata svarar inte med ' + kvar);
  return ut;
}
const etikett = (e, s = 'sv') => e && ((e.labels[s] || e.labels.mul || e.labels.en || {}).value || '');
/* De bästa påståendena för en egenskap: de med rangen "föredragen" om det finns några, annars de vanliga. */
function pastaenden(e, p){
  const l = ((e && e.claims && e.claims[p]) || []).filter(c => c.rank !== 'deprecated' && c.mainsnak.snaktype === 'value'), b = l.filter(c => c.rank === 'preferred');
  return b.length ? b : l;
}
const varden = (e, p) => pastaenden(e, p).map(c => c.mainsnak.datavalue.value);
/* Hela artikeln som ren text, med talen utan tusentalstecken. */
const texter = new Map();
async function artikel(titel, sprak = 'en'){
  const k = sprak + titel; if (texter.has(k)) return texter.get(k);
  const s = (await api(sprak + '.wikipedia.org', { action:'query', prop:'extracts|coordinates', explaintext:'1', redirects:'1', colimit:'5', titles:titel })).query.pages[0];
  const r = { finns:!s.missing, plats:((s.coordinates || []).find(c => c.primary !== false) || null), text:rensa(s.extract || '') };
  texter.set(k, r); return r;
}
const rensa = t => t.replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[–—−]/g, '-').replace(/[’‘]/g, "'").replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/(\d) (?=\d{3}\b)/g, '$1').replace(/\s+/g, ' ');
/* bevis: 'ord & ord|annat ord & ord'. Alla delar ska stå inom 400 tecken från varandra. */
function bevisat(text, bevis){
  const t = text.toLowerCase(), del = bevis.toLowerCase().split('&').map(x => x.trim().split('|'));
  const finns = (s, o) => /^\d/.test(o) ? new RegExp(`(^|[^\\d.])${o.replace('.', '\\.')}(?![\\d])`).test(s) : s.includes(o);
  for (const o of del[0]) for (let i = t.indexOf(o); i >= 0; i = t.indexOf(o, i + 1)) { const s = t.slice(Math.max(0, i - 400), i + 400); if (del.every(d => d.some(x => finns(s, x)))) return true; }
  return false;
}
/* Står talet i artikeln, med högst så här stor skillnad? Fot, miles och miljoner räknas om. */
function talIText(text, v, tol){
  for (const m of text.matchAll(/(\d+(?:\.\d+)?)[ -]?(million|billion|thousand|ft|feet|foot|mi\b|miles?|km|kilometres?|kilometers?)?/gi)) {
    const e = (m[2] || '').toLowerCase(), f = e === 'million' ? 1e6 : e === 'billion' ? 1e9 : e === 'thousand' ? 1e3 : /^(ft|feet|foot)$/.test(e) ? .3048 : /^mi/.test(e) ? 1609.344 : /^k/.test(e) ? 1000 : 1;
    if (Math.abs(m[1] * f - v) <= tol * v) return true;
  }
  return false;
}
function avstand([a, b], [c, d]){ const r = Math.PI / 180, h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); }

/* ----- Länderna ----- */
/* REST Countries har stängt sin öppna adress (v3.1). Uppgifterna de byggde på finns som paketet
   world-countries (mledoze/countries) med samma format, och det är den filen vi hämtar. */
async function lander(){
  const l = await hamta('https://unpkg.com/world-countries@5.1.0/countries.json');
  if (!Array.isArray(l) || l.length < 200) throw new Error('landslistan är trasig');
  return { kalla:'landslistan bakom REST Countries', m:new Map(l.map(x => [x.cca2, x])), m3:new Map(l.map(x => [x.cca3, x.cca2])) };
}
module.exports = { hamta, api, wikidata, entiteter, etikett, pastaenden, varden, artikel, bevisat, talIText, avstand, lander, rensa, ROT, CACHE, antalHamtade:() => hamtade };
if (require.main === module) require('./bygg.js')().catch(e => { console.error(e); process.exit(1); });
