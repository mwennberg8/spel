/* Pokémon och dinosaurier på bild (2.41.0): på spelet, tv:n och telefonerna, skarpa och suddiga.
     node tv/test/varelser.js [mapp för skärmbilder] */
const fs = require('fs'), path = require('path');
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta({}), { tf, tv, tryck } = h, e = (f, a) => tf.evaluate(f, a);
  /* PokeAPI svarar med en egen bild: genomskinlig med en röd ring, så att provet inte hänger på nätet. */
  const png = Buffer.from(await e(() => { const c = document.createElement('canvas'); c.width = c.height = 475; const x = c.getContext('2d'); x.fillStyle = '#c00'; x.beginPath(); x.arc(237, 237, 150, 0, 7); x.fill(); return c.toDataURL('image/png').split(',')[1]; }), 'base64'), hamtat = []; let nere = false;
  for (const s of [tf, tv]) await s.route('https://raw.githubusercontent.com/PokeAPI/**', r => { hamtat.push(r.request().url()); return nere ? r.abort() : r.fulfill({ body:png, contentType:'image/png', headers:{ 'access-control-allow-origin':'*' } }); });
  const P = await e(() => POKEMON), D = await e(() => DINOSAURIER);
  kolla(new Set(P.map(p => p[0])).size === P.length && new Set(P.map(p => p[1])).size === P.length && P.every(p => p.length === 5 && p[2] >= 1 && p[2] <= 5 && p[3] >= 0 && p[3] <= 5 && p[4]), `${P.length} Pokémon är kompletta`);
  kolla(D.every(d => d.length === 9 && d[1].endsWith('?') && d[3] >= 1 && d[3] <= 5 && d[5] && d[6] && d[7] === 'CC BY 2.0' && /^https:\/\/www\.flickr\.com\//.test(d[8]) && fs.existsSync(path.join(__dirname, '../bild/di-' + d[0] + '.webp'))), `${D.length} dinosaurier har foto, fakta och fotograf`);
  kolla(!fs.readdirSync(path.join(__dirname, '../bild')).some(f => f.startsWith('pk-')), 'inga Pokémonbilder ligger i repot');
  await tryck('[data-act=variant][data-v=snabb]'); await tryck('[data-act=start]'); await h.vy('plan');
  await e(() => { S.spec = [{}, {}, {}]; S.dbl = [[], [], []]; S.klipprutor = [[], [], []]; S.barn = S.names.map(() => 0); ['Pokémon', 'Dinosaurier'].forEach((t, n) => { if (!curRound().cats.some(k => k.t === t)) bytKategori(curRound().cats.findIndex(k => !['Pokémon', 'Dinosaurier'].includes(k.t)), t); }); render(); });
  const kol = t => e(t => curRound().cats.findIndex(k => k.t === t), t);
  for (const [kat, id, fil, svar, namn] of [['Pokémon', 'pokemon 25', 'pk-25.webp', 'Pikachu', 'pokemon'], ['Dinosaurier', 'dinosaurie triceratops', 'di-triceratops.webp', 'Triceratops', 'dino']]) {
    const c = await kol(kat); await e(([c, id]) => { const f = INBYGGDA.find(x => x.id === 'b-' + hash(id)); curRound().cats[c].q[0] = [f.q, f.a, f.id]; TVRES = null; render(); }, [c, id]);
    await tryck(`#cell-${c}-0`); await h.vy('fraga'); kolla(h.lage.fraga.bild.skarp && h.lage.fraga.bild.fil === fil && !('a' in h.lage.fraga), svar + ': bilden syns från början och svaret följer inte med');
    await tills(() => tv.evaluate(() => { const k = document.querySelector('canvas'); return k && k.width > 320; }), 'bilden på tv:n'); await tills(() => tf.evaluate(() => document.getElementById('bildc').width > 320), 'bilden på telefonen');
    await h.ryms(svar); await h.bild(tv, namn + '-1-tv'); await h.bild(tf, namn + '-1-telefon');
    await e(() => { S.open.snabb = 0; S.open.sfran = Date.now(); commit(); }); await h.visaSvar(); const t = await tf.innerText('#modal'); kolla(t.includes(svar) && (namn === 'dino' ? /Foto: Joel Kramer, CC BY 2.0/ : /Bild: © The Pokémon Company, via PokeAPI\s/).test(t) && !/PokeAPI, /.test(t), 'svaret visas med var bilden kommer från'); await h.bild(tf, namn + '-2-svar');
    await tryck('[data-act=dres][data-v="1"]'); await vanta(300); await h.bild(tv, namn + '-3-resultat', 900); kolla((await h.tvText()).includes(svar) && !/©, ©|, ©/.test(await h.tvText()), 'resultatet på tv:n');
  }
  kolla(hamtat.length && hamtat.every(u => /\/official-artwork\/\d+\.png$/.test(u)), 'Pokémonbilderna hämtas från PokeAPI');
  /* Suddiga bilder */
  const r = await e(() => { const ut = {}; for (const k of ['Pokémon', 'Dinosaurier', 'Blandat']) { ut[k] = new Set(); for (let i = 0; i < 200; i++) { NASTA = {}; const b = nastaBild(false, k); if (b) ut[k].add(b[0]); } ut[k] = [...ut[k]]; } return ut; });
  kolla(r['Pokémon'].length > 5 && r['Pokémon'].every(f => f.startsWith('pk-')) && r.Dinosaurier.length > 3 && r.Dinosaurier.every(f => f.startsWith('di-')) && !r.Blandat.some(f => f.startsWith('pk-')), 'kategorierna får sina egna suddiga bilder'); kolla(!r['Pokémon'].includes('pk-25.webp') && !r.Dinosaurier.includes('di-triceratops.webp'), 'men inte dem som redan har varit');
  const c = await kol('Pokémon'); await e(c => { S.spec[S.round] = { [c + '-1']:'bild' }; TVRES = null; NASTA = {}; render(); }, c); await tryck(`#cell-${c}-1`); await h.vy('fraga'); kolla(!h.lage.fraga.bild.skarp && /^pk-/.test(h.lage.fraga.bild.fil) && /Vilken Pokémon/.test(await tf.innerText('#modal')), 'suddig Pokémon'); await e(() => { T.left = 18; }); await vanta(500);
  await h.bild(tv, 'pokemon-4-suddig'); await e(() => { S.open = null; render(); });
  /* Utan nät */
  nere = true; const nr = P.map(p => p[0]).find(n => !hamtat.some(u => u.endsWith(`/${n}.png`))); await e(([c, nr]) => { const f = INBYGGDA.find(x => x.id === 'b-' + hash('pokemon ' + nr)); curRound().cats[c].q[2] = [f.q, f.a, f.id]; TVRES = null; render(); }, [c, nr]); await tryck(`#cell-${c}-2`); await tills(async () => /gick inte att ladda/i.test(await tf.innerText('#modal')), 'felet'); await tryck('[data-act=nyfraga]'); await vanta(200); kolla(await e(nr => fragaI(S.open)[2] !== 'b-' + hash('pokemon ' + nr), nr), 'utan internet går det att byta fråga');
  await h.klar();
});
