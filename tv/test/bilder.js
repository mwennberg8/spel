/* Bildfrågor som hör till kategorin, kartor och kända platser, och minuspoäng utan tv.
     node tv/test/bilder.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta, assert } = require('./hjalp');
const fs = require('fs'), path = require('path');
kor(async () => {
  const h = await starta(), { tf, tv, tryck, bild, vy, ryms } = h, mapp = path.join(__dirname, '..', 'bild');

  console.log('Listorna');
  const L = await tf.evaluate(() => ({ B:BILDER, K:BILDKAT, P:PLATSER, S:SPELARE.map(s => s[0]), F:FLAGGOR.map(f => 'fl-' + f[0] + '.webp').concat(DINOSAURIER.map(d => 'di-' + d[0] + '.webp')), kat:[...new Set(INBYGGDA.map(f => f.kat))], SE:SERIEFOTO.map(f => f[0]) }));
  const filer = new Set(L.B.map(b => b[0]));
  assert.deepEqual(L.B.concat(L.P.map(p => ['pl-' + p[0] + '.webp'])).filter(b => !b[0].startsWith('pk-') && !fs.existsSync(path.join(mapp, b[0]))), []); kolla(true, `${L.B.length} suddiga bilder och ${L.P.length} platser har en fil`);
  assert.deepEqual(fs.readdirSync(mapp).filter(f => f.endsWith('.webp') && !f.startsWith('lo-') && !filer.has(f) && !L.F.includes(f) && !L.SE.includes(f) && !L.P.some(p => 'pl-' + p[0] + '.webp' === f) && !L.S.some(s => 'sp-' + s + '.webp' === f)), []); kolla(true, 'ingen bildfil är över');
  assert.deepEqual(Object.keys(L.K).filter(k => !L.kat.includes(k)), []); assert.deepEqual(Object.values(L.K).join(' ').split(' ').filter(f => !filer.has(f + '.webp')), []); kolla(true, 'kategorierna och bilderna i BILDKAT finns');
  kolla(filer.size === L.B.length && new Set(L.P.map(p => p[0])).size === L.P.length && L.B.every(b => b[1] && b[2] >= 0 && b[2] <= 6 && b[4] && /^https:/.test(b[5])), 'inga dubbletter, och alla har fotograf');
  kolla(L.P.every(p => L.kat.includes(p[1]) && p[2].endsWith('?') && p[3] && p[4] >= 1 && p[4] <= 5 && p[5] >= 0 && p[5] <= 5 && p[6] && p[7] && p[8] && /^https:/.test(p[9])), 'platserna är kompletta');

  console.log('Bilden hör till kategorin');
  for (const [i, n] of ['Markus', 'Anna', 'Lisa', 'Olle'].entries()) await tf.fill('#p' + i, n);
  await tf.evaluate(() => { S.variant = 'snabb'; render(); }); await tryck('[data-act=start]'); await vy('plan');
  const fel = await tf.evaluate(() => { const ut = [];
    for (const [k, l] of Object.entries(BILDKAT)) for (let i = 0; i < 25; i++) { const b = tagBild(false, k); if (!b) { ut.push(k + ': ingen'); break; } if (!l.split(' ').includes(b.fil.slice(0, -5))) ut.push(k + ': ' + b.a); NASTA = {}; }
    if (tagBild(false, 'Min egen kategori')) ut.push('okänd kategori'); if (!tagBild(false, 'Blandat')) ut.push('Blandat'); return ut; });
  assert.deepEqual(fel, []); kolla(true, 'varje kategori får bara sina egna bilder, och en okänd får ingen');
  await tf.evaluate(() => { lsSet('fk-bilder', []); NASTA = {}; }); const antal = await tf.evaluate(() => { S.spec = undefined; S.dbl = S.dbl.map(() => pickDoubles()); const c = curRound().cats; return c.map((k, i) => [k.t, [0,1,2,3,4].filter(r => specI(i, r) === 'bild').length, katBilder(k.t).length > 0]); });
  kolla(antal.every(([, n, har]) => n <= (har ? 1 : 0)) && antal.reduce((s, x) => s + x[1], 0) === Math.min(3, antal.filter(x => x[2]).length), 'tre bildfrågor per omgång, i olika kategorier där det finns bilder');
  kolla(await tf.evaluate(() => { const k = curRound().cats, v = forladda(); return k.every((x, i) => ![0,1,2,3,4].some(r => specI(i, r) === 'bild') || v.includes(nastaBild(false, x.t)[0])); }), 'bilderna laddas i förväg');
  const bara = await tf.evaluate(() => { const l = BILDKAT['Ord & språk'].split(' ').map(x => x + '.webp'); lsSet('fk-bilder', l); NASTA = {}; return nastaBild(false, 'Ord & språk'); }); kolla(bara === null, 'har alla i kategorin nyss visats blir rutan en vanlig fråga');

  console.log('Flagga');
  const oppna = async (kat, fil) => { await tf.evaluate(([kat, fil]) => { S.open = null; TVRES = null; S.used = S.used.map(() => []); S.dbl = S.dbl.map(() => []); S.spec = S.dbl.map(() => ({ '0-1':'bild' })); lsSet('fk-bilder', []); NASTA = {}; curRound().cats[0].t = kat; if (fil) NASTA[norm(kat)] = BILDER.find(b => b[0] === fil); S.t++; render(); }, [kat, fil]); await vanta(200); await tryck('#cell-0-1'); await vy('fraga'); };
  await oppna('Världen', 'fl-jp.webp'); kolla(await tf.evaluate(() => S.open.bild.a === 'Japan' && S.open.bild.q === 'Vilket lands flagga är det på bilden?'), 'suddig flagga i Världen'); await vanta(900); await bild(tv, 'bk-1-flagga'); await ryms('flaggan');

  console.log('Kartor och platser');
  const lagg = async nyckel => { await tf.evaluate(nyckel => { S.open = null; TVRES = null; S.used = S.used.map(() => []); S.spec = S.dbl.map(() => ({})); S.klipprutor = S.dbl.map(() => []); const id = 'b-' + hash('plats ' + nyckel), f = INBYGGDA.find(x => x.id === id); curRound().cats[0].t = f.kat; curRound().cats[0].q[2] = [f.q, f.a, f.id]; S.t++; render(); }, nyckel); await vanta(250); await tryck('#cell-0-2'); await vy('fraga'); await tills(() => tv.evaluate(() => { const c = document.getElementById('bildc'); return c && c.width > 300; }), 'bilden på tv:n'); await vanta(300); };
  for (const [n, namn] of [['k-italien', 'karta'], ['k-karlstad', 'sverige'], ['k-vattern', 'sjo'], ['k-rhodos', 'o'], ['kalmar', 'slott'], ['burj', 'hog'], ['montstmichel', 'bred']]) {
    await lagg(n); const p = L.P.find(x => x[0] === n); kolla((await h.tvText()).includes(p[2]) && h.lage.fraga.bild.skarp && !JSON.stringify(h.lage.fraga).includes(p[3]), p[2].slice(0, 45) + ' (' + p[3] + ')');
    await bild(tv, 'bk-2-' + namn); await ryms(n); await bild(tf, 'bk-3-' + namn);
    kolla(await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'ryms på telefonen'); }

  console.log('Kartan på resultatet');
  await lagg('k-italien'); await tf.evaluate(() => { S.open.snabb = 1; S.open.sfran = Date.now(); render(); }); await h.visaSvar(); kolla(/Bild: Natural Earth, public domain/.test(await tf.innerText('.foto')) && /−150/.test(await tf.innerText('[data-act=dres][data-v="0"]')), 'källan syns, och Fel visar vad det kostar'); await bild(tf, 'bk-4-svar');
  await tryck('[data-act=dres][data-v="0"]'); kolla(await tf.evaluate(() => S.scores[1]) === -150, 'fel svar ger minus halva poängen'); await tills(async () => /Fel svar −150/i.test(await h.tvText()), 'minus på tv:n'); kolla(true, 'tv:n visar minuspoängen'); await bild(tv, 'bk-5-minus'); await ryms('minus');
  await tryck('#modal [data-act=undo]'); kolla(await tf.evaluate(() => S.scores[1]) === 0, 'ångra ger tillbaka poängen');
  await tryck('[data-act=dres][data-v="1"]'); await tills(() => h.lage.res, 'resultatet'); await vanta(1300); kolla((await h.tvText()).includes('Bild: Natural Earth'), 'källan syns på tv:n'); await bild(tv, 'bk-6-res'); await ryms('resultatet');
  await tf.evaluate(() => { VIEW = null; lsSet('fk-regler', { minus:false }); S.variant = 'snabb'; render(); }); kolla(await tf.evaluate(() => avdrag({ c:0, r:2 }) === 0), 'minuspoäng går att stänga av');
  await tf.evaluate(() => { lsSet('fk-regler', {}); S.variant = 'tur'; render(); }); kolla(await tf.evaluate(() => avdrag({ c:0, r:2 }) === 0), 'och finns inte när man svarar i tur och ordning');

  console.log('Notis när bilderna börjar ta slut');
  await tf.evaluate(() => { S = fresh(['Markus', 'Anna', 'Lisa', 'Olle']); for (const k of ['fk-bilder', 'fk-klipp', 'fk-media', 'fk-mediadolj']) localStorage.removeItem(k); D.spelade = new Set(); render(); });
  kolla(!await tf.locator('.fyllpa').count(), 'ingen notis när allt är nytt');
  await tf.evaluate(() => { const s = mediaSorter(); ['Kartor i Världen', 'Ljudklipp: Melodifestivalen'].forEach(n => s[n].slice(0, Math.floor(s[n].length * .75) - 1).forEach(minnsMedia)); render(); }); kolla(!await tf.locator('.fyllpa').count(), 'inte heller när mer än en fjärdedel är kvar');
  await tf.evaluate(() => { const s = mediaSorter(); ['Kartor i Världen', 'Ljudklipp: Melodifestivalen'].forEach(n => s[n].slice(0, -4).forEach(minnsMedia)); render(); });
  const notis = await tf.innerText('.fyllpa'); kolla(/Kartor i Världen: 4 av 45 kvar/.test(notis) && /Ljudklipp: Melodifestivalen: 4 av 22 kvar/.test(notis), 'notisen säger vad som är på väg att ta slut'); await tf.locator('.fyllpa').scrollIntoViewIfNeeded(); await bild(tf, 'bk-7-notis');
  kolla(await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth && /Kartor i Världen \(4 av 45 kvar\)/.test(mediaText(mediaSnartSlut()))), 'ryms på 360 px, och texten går att skicka');
  await tf.evaluate(() => { markeraKlipp(Object.keys(KLIPPID)[0]); lsSet('fk-klipp', []); }); kolla(await tf.evaluate(() => (lsGet('fk-media', []) || []).includes('l-' + Object.keys(KLIPPID)[0])), 'klippen räknas även när de har börjat om');
  await tryck('[data-act=mediadolj]'); kolla(!await tf.locator('.fyllpa').count(), 'notisen går att dölja');
  await tf.evaluate(() => { mediaSorter()['Kartor i Sverige runt'].forEach(minnsMedia); render(); }); kolla(/Sverige runt: alla har visats/.test(await tf.innerText('.fyllpa')) && !/Världen/.test(await tf.innerText('.fyllpa')), 'men kommer tillbaka när något mer är på väg att ta slut');
  await h.klar();
});
