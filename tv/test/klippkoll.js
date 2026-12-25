/* Letar upp id hos Deezer till klippen i tv/klipplista.js och kontrollerar dem som har ett.
     node tv/test/klippkoll.js            visar vad som hittas och vad som saknas
     node tv/test/klippkoll.js --skriv    skriver in id:n som hittades i listan
   Läs igenom träffarna: artist, låt och skiva ska vara originalet och inte en cover. */
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const FIL = path.resolve(__dirname, '../klipplista.js'), SKRIV = process.argv.includes('--skriv');
const KLIPP = new Function(fs.readFileSync(FIL, 'utf8') + ';return KLIPP;')();
const vanta = ms => new Promise(r => setTimeout(r, ms));
const n = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const hamta = vag => new Promise((j, f) => execFile('curl', ['-sS', '-m', '15', 'https://api.deezer.com/' + vag], { maxBuffer:4e6 }, (e, ut) => { if (e) return f(e); try { j(JSON.parse(ut)); } catch(x) { f(x); } }));
async function api(vag){
  for (let i = 0; ; i++) { let j; try { j = await hamta(vag); } catch(e) { if (i > 2) throw e; j = { error:{ code:4 } }; } if (j.error && j.error.code === 4 && i < 6) { await vanta(1500 * (i + 1)); continue; } return j; }
}
const DALIG = /karaoke|tribute|cover|remix|\blive\b|instrumental|unplugged|mob wife|vain elämää|piano version|sped up|slowed|8 bit|lullaby|workout|made famous|in the style/i;
async function leta(artist, lat){
  const kort = lat.replace(/\s*[([].*?[)\]]/g, '').trim() || lat, fragor = [`artist:"${artist}" track:"${kort}"`, `${artist} ${kort}`], ut = new Map();
  for (const q of fragor) { for (const t of (await api('search?limit=25&q=' + encodeURIComponent(q))).data || []) ut.set(t.id, t); if (ut.size) break; }
  const poang = t => (n(t.artist.name) === n(artist) ? 4 : n(t.artist.name).includes(n(artist)) || n(artist).includes(n(t.artist.name)) ? 2 : 0) + (n(t.title) === n(lat) ? 3 : n(t.title).startsWith(n(kort)) ? 2 : 0) - (DALIG.test(t.title + ' ' + t.album.title + ' ' + t.artist.name) ? 5 : 0) + t.rank / 1e6;
  return [...ut.values()].filter(t => t.preview).sort((a, b) => poang(b) - poang(a)).slice(0, 3).map(t => ({ t, p:poang(t) }));
}
(async () => {
  let text = fs.readFileSync(FIL, 'utf8'), ok = 0; const dalig = [], ko = Object.entries(KLIPP).flatMap(([g, l]) => l.map(k => [g, k]));
  const rad = async ([g, k]) => {
    const [id, , , artist, lat, svar] = k, namn = `${g}: ${artist} – ${lat}${svar ? ' (' + svar + ')' : ''}`;
    if (id) { const t = await api('track/' + id); if (t.preview && n(t.title).includes(n(lat).split(' ')[0])) ok++; else dalig.push(`${namn}: id ${id} ${t.title ? '= ' + t.artist.name + ' – ' + t.title + (t.preview ? '' : ', inget klipp') : 'finns inte'}`); return; }
    const l = await leta(artist, lat), b = l[0];
    if (!b || b.p < 4) { dalig.push(`${namn}: ${l.map(x => `${x.t.id} ${x.t.artist.name} – ${x.t.title} [${x.t.album.title}]`).join(' | ') || 'ingen träff'}`); return; }
    ok++; console.log(`${namn}\n    ${b.t.id} ${b.t.artist.name} – ${b.t.title} [${b.t.album.title}]`);
    if (SKRIV) { const q = x => x.includes("'") ? JSON.stringify(x) : `'${x}'`, svans = `${q(artist)}, ${q(lat)}, `, rader = text.split('\n'), i = rader.findIndex(r => r.startsWith('    [0, ') && r.includes(svans)); if (i < 0) dalig.push(namn + ': hittar inte raden'); else { rader[i] = rader[i].replace('[0,', `[${b.t.id},`); text = rader.join('\n'); } }
  };
  await Promise.all([1, 2, 3, 4].map(async () => { while (ko.length) await rad(ko.shift()); }));
  if (SKRIV) fs.writeFileSync(FIL, text);
  console.log(`\n${ok} klipp är bra, ${dalig.length} behöver ses över`); dalig.forEach(d => console.log('  ! ' + d));
  process.exit(dalig.length ? 1 : 0);
})().catch(e => { console.error('MISSLYCKADES:', e.message); process.exit(1); });
