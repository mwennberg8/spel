/* Tredje delen av hamta.js: går igenom ämnena, kontrollerar dem mot källorna och skriver hamtat.js och rapport.txt. */
const fs = require('fs'), path = require('path');
const H = require('./hamta.js'), L = require('./amnen-land.js'), O = require('./amnen-ovrigt.js');
const KAT = 'Länder & huvudstäder';
const genitiv = n => /[sxz]$/i.test(n) ? n : n + 's';
const forst = a => a.split('|')[0];
const miljo = ['bilder'].reduce((m, x) => (m[x] = process.argv.includes('--' + x), m), {});
/* Enheterna som Wikidata använder, omräknade till meter eller minuter. */
const ENHET = { Q11573:1, Q828224:1000, Q174728:.01, Q3710:.3048, Q253276:1609.344, Q7727:1, Q11574:1 / 60, Q25235:60 };
const TILL = { m:1, km:1000, min:1, '':1 };
module.exports = async function(){
  const nej = [], ok = {}, ut = { nya:{}, barn:[], narmast:[], vilketar:[], kartnal:[], flaggor:[], bilder:[] };
  const med = (sort, rad, lista) => { ok[sort] = (ok[sort] || 0) + 1; lista.push(rad); }, falla = (sort, vad, varfor) => nej.push(`${sort} | ${vad} | ${varfor}`);
  const prov = async (sort, vad, f) => { try { const fel = await f(); if (fel) falla(sort, vad, fel); } catch (e) { falla(sort, vad, 'fel: ' + e.message); } };
  const nya = (kat, rad, sort) => med(sort, rad, ut.nya[kat] = ut.nya[kat] || []);
  /* Artiklar kan heta olika saker: 'Common wombat|Wombat'. Den första som finns används. */
  const finn = async a => { for (const t of a.split('|')) { const r = await H.artikel(t); if (r.finns && r.text) return r; } throw new Error('artikeln saknas: ' + a); };
  const bevis = async (artikel, b) => H.bevisat((await finn(artikel)).text, b) ? '' : `hittar inte "${b}" i ${artikel}`;

  /* ----- Länderna ur Wikidata och den andra källan ----- */
  const { kalla, m:REST, m3 } = await H.lander();
  const sq = `SELECT ?c ?iso WHERE { ?c wdt:P297 ?iso ; wdt:P31 wd:Q3624078 . }`, sv = await H.hamta('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(sq));
  const qid = new Map(sv.results.bindings.map(b => [b.iso.value, b.c.value.split('/').pop()])), iso = new Map([...qid].map(([a, b]) => [b, a]));
  const land = await H.entiteter([...qid.values()]), LAND = k => land.get(qid.get(k));
  const NAMN = { NL:'Nederländerna', AE:'Förenade Arabemiraten', CN:'Kina', US:'USA', SZ:'Eswatini', IE:'Irland' }, namn = k => NAMN[k] || H.etikett(LAND(k));
  const utanTecken = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const huvudstader = new Map();
  for (const [k] of qid) { const v = H.varden(LAND(k), 'P36').map(x => x.id); if (v.length === 1) huvudstader.set(k, v[0]); }
  const stader = await H.entiteter([...new Set(huvudstader.values())]);
  const folk = k => { const p = H.pastaenden(LAND(k), 'P1082').map(c => ({ v:+c.mainsnak.datavalue.value.amount, t:((((c.qualifiers || {}).P585 || [])[0] || {}).datavalue || { value:{ time:'' } }).value.time })).sort((a, b) => a.t < b.t ? 1 : -1); return p[0] && p[0].v; };
  const yta = k => { const v = H.varden(LAND(k), 'P2046').map(x => x.amount * (x.unit.endsWith('Q712226') ? 1 : x.unit.endsWith('Q25343') ? 1e-6 : NaN)).filter(x => x > 0), r = REST.get(k).area; return v.some(x => Math.abs(x - r) < .2 * r) ? Math.min(r, ...v) : NaN; };
  const grannar = k => new Set(REST.get(k).borders.map(x => m3.get(x)).filter(x => qid.has(x)));
  const wdGrannar = k => new Set(H.varden(LAND(k), 'P47').map(x => iso.get(x.id)).filter(Boolean));

  for (const [k, niva, fakta, b, eget, annan] of L.HUVUDSTAD) await prov('huvudstad', k, async () => {
    const s = stader.get(huvudstader.get(k)); if (!s) return 'inte exakt en huvudstad i Wikidata';
    const en = s.sitelinks.enwiki.title, r = REST.get(k).capital; if (r.length !== 1) return kalla + ' har flera huvudstäder';
    const lika = [en, H.etikett(s, 'en'), H.etikett(s)].some(x => utanTecken(x).includes(utanTecken(r[0])) || utanTecken(r[0]).includes(utanTecken(x)));
    if (!lika) return `${kalla} säger ${r[0]}, Wikidata ${en}`;
    const fel = await bevis(annan || en, b); if (fel) return fel;
    nya(KAT, [niva, `Vad heter ${genitiv(namn(k))} huvudstad?`, eget || H.etikett(s), fakta], 'huvudstad');
  });
  for (const [k, niva, fakta, artikel, b, hav = ''] of L.GRANNAR) await prov('granne', k, async () => {
    const g = [...grannar(k)], w = wdGrannar(k); if (!g.length || g.length > 2) return `${g.length} grannländer i ${kalla}`;
    const extra = [...w].filter(x => !g.includes(x) && !hav.split(',').includes(x)); if (!g.every(x => w.has(x))) return 'Wikidata har inte ' + g.filter(x => !w.has(x));
    if (extra.length) return 'Wikidata har också ' + extra;
    const fel = await bevis(artikel, b); if (fel) return fel;
    nya(KAT, [niva, g.length === 1 ? `Vilket är det enda land som ${namn(k)} har landgräns mot?` : `Vilka två länder gränsar ${namn(k)} till?`, g.map(namn).sort((x, y) => x.localeCompare(y, 'sv')).join(' och '), fakta], 'granne');
  });
  const pengar = await H.entiteter([...new Set(L.VALUTA.flatMap(([k]) => H.varden(LAND(k), 'P38').map(x => x.id)))]);
  for (const [k, niva, svar, ord, fakta, artikel, b, egen] of L.VALUTA) await prov('valuta', k, async () => {
    const o = ord.split('|'), r = Object.values(REST.get(k).currencies), w = H.varden(LAND(k), 'P38').map(x => H.etikett(pengar.get(x.id), 'en').toLowerCase());
    if (r.length !== 1 || !o.some(x => r[0].name.toLowerCase().includes(x))) return `${kalla} säger ${r.map(x => x.name)}`;
    if (!w.some(y => o.some(x => y.includes(x)))) return 'Wikidata säger ' + w;
    const fel = await bevis(artikel, b); if (fel) return fel;
    nya(KAT, [niva, egen || `Vad heter ${genitiv(namn(k))} valuta?`, svar, fakta], 'valuta');
  });
  const sprak = await H.entiteter([...new Set(L.SPRAK.flatMap(([k]) => H.varden(LAND(k), 'P37').map(x => x.id)))]);
  for (const [k, niva, svar, ord, var_, fakta, artikel, b] of L.SPRAK) await prov('språk', k, async () => {
    const r = Object.values(REST.get(k).languages).map(x => x.toLowerCase()), w = H.varden(LAND(k), 'P37').map(x => H.etikett(sprak.get(x.id), 'en').toLowerCase());
    if (!r.some(x => x.includes(ord))) return `${kalla} säger ${r}`; if (!w.some(x => x.includes(ord))) return 'Wikidata säger ' + w;
    const fel = await bevis(artikel, b); if (fel) return fel;
    nya(KAT, [niva, w.length > 1 || r.length > 1 ? `Vilket språk talar de flesta ${var_}?` : `Vilket är det officiella språket ${var_}?`, svar, fakta], 'språk');
  });
  for (const [niva, vad, lander, fakta, artikel, b] of L.JAMFOR) await prov('jämför', lander.join(), async () => {
    const v = lander.map(vad === 'yta' ? yta : folk); if (v.some(x => !(x > 0))) return 'källorna är inte överens: ' + v;
    if (v[0] < 1.08 * Math.max(...v.slice(1))) return 'för lika: ' + v;
    if (vad === 'folk') for (let i = 0; i < lander.length; i++) { const t = (await finn(LAND(lander[i]).sitelinks.enwiki.title)).text; if (!H.talIText(t, v[i], .1)) return `folkmängden ${v[i]} för ${lander[i]} står inte i Wikipedia`; }
    const fel = await bevis(artikel, b); if (fel) return fel;
    const n = lander.map(namn).sort((x, y) => x.localeCompare(y, 'sv'));
    nya(KAT, [niva, `Vilket land ${vad === 'yta' ? 'är störst till ytan' : 'har flest invånare'}: ${n[0]}, ${n[1]} eller ${n[2]}?`, namn(lander[0]), fakta], 'jämför');
  });
  for (const [niva, q, a, fakta, artikel, b] of L.LAND) await prov('land', q, async () => (await bevis(artikel, b)) || void nya(KAT, [niva, q, a, fakta], 'land'));
  for (const [q, a, grupp, artikel, b] of L.LANDBARN) await prov('barn', q, async () => (await bevis(artikel, b)) || void med('barn', [q, a, KAT, grupp], ut.barn));
  for (const [nyckel, l, niva, barn, fakta, b, artikel] of L.FLAGG) await prov('flagga', l, async () => {
    const k = nyckel.toUpperCase(), e = LAND(k); if (!e && !['AX', 'FO', 'XK', 'PS', 'TW'].includes(k)) return 'landet saknas i Wikidata'; if (e && utanTecken(H.etikett(e)) !== utanTecken(l) && !['AE', 'SZ', 'CD', 'CG', 'TL'].includes(k)) return 'Wikidata kallar landet ' + H.etikett(e);
    return (await bevis(artikel || 'Flag of ' + (REST.get(k) || { name:{} }).name.common, b)) || void med('flagga', [nyckel, l, niva, barn, fakta], ut.flaggor);
  });

  /* ----- Tal, årtal och platser ----- */
  const poster = await H.wikidata([...new Set([...O.TAL.map(x => x[5]), ...O.AR.map(x => x[4]), ...O.KARTA.map(x => x[5]), ...O.BILD.map(x => forst(x[7]))])]);
  const svensk = async e => { const s = e && e.sitelinks.svwiki; return s ? (await H.artikel(s.title, 'sv')).text : ''; };
  const dag = (e, p) => { const v = H.varden(e, p).filter(x => x.precision === 11)[0]; return v && v.time.slice(1, 11).split('-').map(Number); };
  for (const [kat, niva, q, enhet, fakta, artikel, k, b] of O.TAL) await prov('tal', q, async () => {
    const e = poster.get(artikel), t = (await finn(artikel)).text; let a;
    if (k.folk) { const c = iso.get(e.id), v = folk(c); if (!H.talIText(t, v, .03)) return `folkmängden ${v} står inte i Wikipedia`; a = k.folk === 1e6 ? Math.round(v / 1e6) : Math.round(v / k.folk) * k.folk; }
    else if (k.alder) { const f = dag(e, 'P569'), d = dag(e, 'P570'); if (!f || !d) return 'saknar exakta dagar'; a = d[0] - f[0] - (d[1] < f[1] || d[1] === f[1] && d[2] < f[2] ? 1 : 0); if (!new RegExp(`\\b${f[0]}\\b`).test(t) || !new RegExp(`\\b${d[0]}\\b`).test(t)) return 'åren står inte i Wikipedia'; }
    else if (k.p) {
      const v = H.varden(e, k.p).map(x => x.amount * (k.i ? ENHET[x.unit.split('/').pop()] / TILL[k.i] : 1)).filter(x => x > 0); if (!v.length) return 'inget värde i Wikidata för ' + k.p;
      const i = v.filter(x => H.talIText(t, x * (k.i === 'km' ? 1000 : 1), .004) || H.talIText(t, x, .004)); if (!i.length) return `Wikidata säger ${v}, men det står inte i Wikipedia`;
      if (Math.max(...i) > 1.01 * Math.min(...i)) return 'flera olika värden: ' + i; a = Math.round(Math.max(...i));
    } else { a = k.v; const s = await svensk(e); if (!s) return 'saknar svensk artikel'; if (!new RegExp(`(^|\\D)${a}(?!\\d)`).test(s) && !({ 24:/tjugofyra/, 7:/sju/, 8:/åtta/, 11:/elva/, 16:/sexton/ }[a] || /$^/).test(s)) return `${a} står inte i svenska Wikipedia`; }
    const fel = H.bevisat(t, b) ? '' : `hittar inte "${b}" i ${artikel}`; if (fel) return fel;
    med('tal', [kat, niva, q, a, enhet, fakta], ut.narmast);
  });
  for (const [kat, niva, q, fakta, artikel, egenskap, b, eget] of O.AR) await prov('år', q, async () => {
    const e = poster.get(artikel), t = (await finn(artikel)).text, s = await svensk(e); let a = eget && eget.v;
    if (/\d{4}/.test(fakta)) return 'årtal i faktaraden';
    if (!a) { const l = egenskap.split('|').map(p => H.varden(e, p).filter(x => x.precision >= 9).map(x => +x.time.slice(1, 5))).find(x => x.length); if (!l) return 'inget år i Wikidata'; a = Math.min(...l); }
    const star = x => new RegExp(`(^|\\D)${a}(?!\\d)`).test(x); if (!star(t.slice(0, 6000))) return `${a} enligt Wikidata, men det står inte i början av artikeln`;
    if (s && !star(s)) return `${a} står inte i svenska Wikipedia`; if (!s && eget) return 'saknar svensk artikel';
    const fel = H.bevisat(t, b) ? '' : `hittar inte "${b}" i ${artikel}`; if (fel) return fel;
    med('år', [kat, niva, q, a, fakta], ut.vilketar);
  });
  for (const [kat, niva, q, svar, fakta, artikel, start, tol, b] of O.KARTA) await prov('karta', q, async () => {
    const r = await finn(artikel), v = H.varden(poster.get(artikel), 'P625')[0]; if (!v || !r.plats) return 'saknar koordinater';
    const km = H.avstand([v.latitude, v.longitude], [r.plats.lat, r.plats.lon]); if (km > tol) return `källorna skiljer ${km.toFixed(1)} km`;
    const fel = H.bevisat(r.text, b) ? '' : `hittar inte "${b}" i ${artikel}`; if (fel) return fel;
    med('karta', [kat, niva, q, svar, +v.latitude.toFixed(3), +v.longitude.toFixed(3), fakta].concat(start || []), ut.kartnal);
  });

  /* ----- Bilderna: bara fria licenser. Med --bilder hämtas filerna till cache/bilder, annars bara uppgifterna ----- */
  const fri = /^(CC0|CC BY(-SA)? [\d.]+|CC BY(-SA)?|Public domain|PDM|No restrictions|Attribution)/i, mapp = path.join(H.CACHE, 'bilder');
  for (const [nyckel, kat, q, a, niva, barn, fakta, artikel, b, egen] of O.BILD) await prov('bild', nyckel, async () => {
    const fel = await bevis(artikel, b); if (fel) return fel;
    const fil = egen || H.varden(poster.get(forst(artikel)), 'P18')[0]; if (!fil) return 'ingen bild i Wikidata';
    const s = (await H.api('commons.wikimedia.org', { action:'query', prop:'imageinfo', iiprop:'url|extmetadata|size', iiurlwidth:'960', titles:'File:' + fil })).query.pages[0], i = s.imageinfo && s.imageinfo[0]; if (!i) return 'bilden saknas: ' + fil;
    const x = i.extmetadata || {}, lic = (x.LicenseShortName || {}).value || ''; if (!fri.test(lic)) return 'licensen går inte att använda: ' + lic;
    const foto = ((x.Artist || {}).value || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#?\w+;/g, ' ').replace(/\(?\s*[\w.]+@[\w.]+\s*\)?|\(\s*https?:[^)]*\)/g, '').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim().slice(0, 60) || 'Wikimedia Commons';
    if (miljo.bilder) { const f = path.join(mapp, nyckel + path.extname(new URL(i.thumburl || i.url).pathname).toLowerCase()); if (!fs.existsSync(f)) { fs.mkdirSync(mapp, { recursive:true }); fs.writeFileSync(f, await H.hamta(i.thumburl || i.url, true)); } }
    med('bild', [nyckel, kat, q, a, niva, barn, fakta, foto, lic, i.descriptionurl], ut.bilder);
  });

  const lista = (n, l) => `  ${n}: [\n${l.map(r => '    ' + JSON.stringify(r)).join(',\n')}\n  ]`;
  fs.writeFileSync(path.join(H.ROT, 'hamtat.js'), `/* Skrivs av verktyg/hamta/hamta.js. Ändra inte här, utan i amnen-land.js och amnen-ovrigt.js.
   Svaren kommer från Wikidata och är kontrollerade mot Wikipedia och ${kalla}. Samma radformat som i fragor.js, narmast.js,
   kartnal.js, flaggor.js och platser.js. Läggs ihop med dem i index.html. */
const HAMTAT = {
  nya: {\n${Object.entries(ut.nya).map(([k, l]) => `    ${JSON.stringify(k)}: [\n${l.map(r => '      ' + JSON.stringify(r)).join(',\n')}\n    ]`).join(',\n')}\n  },
${['barn', 'narmast', 'vilketar', 'kartnal', 'flaggor', 'bilder'].map(n => lista(n, ut[n])).join(',\n')}
};
if (typeof module !== 'undefined') module.exports = HAMTAT;
`);
  const rapport = `Med: ${JSON.stringify(ok)}\nFöll bort: ${nej.length}\n${nej.join('\n')}\n`; fs.writeFileSync(path.join(__dirname, 'rapport.txt'), rapport);
  console.log(rapport + `\n${H.antalHamtade()} nya hämtningar`);
};
