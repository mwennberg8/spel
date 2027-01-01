/* Barnfrågor efter ålder: valet på startsidan, vilka frågor som kommer och vad spelet minns.
     node tv/test/alder.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, assert } = require('./hjalp.js');
kor(async () => {
  const h = await starta({ koppla:false }), { tf, tryck, bild } = h;
  await tf.evaluate(() => { localStorage.setItem('fk-barnnamn', '["ella"]'); S = fresh(['Markus', 'Ella', 'Olle']); render(); });
  kolla(await tf.evaluate(() => alder(1)) === 5 && await tf.inputValue('#alder1') === '5', 'ett barn från förut räknas som fem år');
  await tf.selectOption('#alder1', '3'); await tf.selectOption('#alder2', '8'); await bild(tf, 'alder-1-start');
  assert.deepEqual(await tf.evaluate(() => S.barn), [0, 3, 8]); kolla(await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'startsidan ryms på 360 px');
  /* Svar från Homey, tv:n eller telefonerna medan väljaren är öppen får inte rita om den. */
  const bytt = () => tf.evaluate(() => window.sel !== document.getElementById('alder2'));
  await tf.evaluate(() => { window.sel = document.getElementById('alder2'); }); await tf.tap('#alder2');
  await tf.evaluate(() => { render(true); VISAREGLER = true; render(true); });
  kolla(!await bytt() && !await tf.locator('.rules').count(), 'en öppen väljare ritas inte om av något i bakgrunden');
  await tf.selectOption('#alder2', '9'); await tills(bytt, 'omritning efter valet');
  kolla(await tf.evaluate(() => S.barn[2]) === 9 && await tf.locator('.rules').count() === 1, 'valet sparas och det som väntade ritas efteråt');
  await tf.evaluate(() => { VISAREGLER = false; render(); window.sel = document.getElementById('alder2'); }); await tf.tap('#alder2'); await tf.evaluate(() => render(true)); kolla(!await bytt(), 'andra gången också');
  await tf.evaluate(() => document.querySelector('h2').dispatchEvent(new MouseEvent('mousedown', { bubbles:true }))); await tills(bytt, 'omritning när väljaren stängs utan val');
  kolla(await tf.evaluate(() => !VALJARE && S.barn[2] === 9), 'stängs den utan val ritas sidan ändå om'); await tf.selectOption('#alder2', '8');
  await tryck('[data-act=ordna]'); await tryck('[data-act=pned][data-p="1"]'); assert.deepEqual(await tf.evaluate(() => S.barn), [0, 8, 3]); kolla(true, 'åldern följer med när ordningen ändras'); await tryck('[data-act=pupp][data-p="2"]'); await tryck('[data-act=ordna]'); 
  assert.deepEqual(await tf.evaluate(() => fresh(['Olle', 'Markus', 'Ella', 'Ny']).barn), [8, 0, 3, 0]); kolla(true, 'åldern är kopplad till namnet till nästa spel');
  kolla(!await tf.locator('.rules').count(), 'reglerna är dolda från början'); await tf.fill('#p0', 'Marja'); await tryck('[data-act=visaregler]'); await bild(tf, 'regler-2');
  kolla(/Dubbel/.test(await tf.innerText('.rules')) && await tf.innerText('[data-act=visaregler]') === 'Dölj regler' && await tf.inputValue('#p0') === 'Marja', 'Visa regler visar dem, och namnen ligger kvar'); await tryck('[data-act=visaregler]'); kolla(!await tf.locator('.rules').count(), 'och går att dölja igen');
  const r = await tf.evaluate(() => {
    const ut = {}, alla = new Map(allaBarn().map(f => [f.id, f])), teman = kategorier().map(k => k.t);
    ut.grupper = BARNALDER.map(gruppFor).join('');
    for (const ar of BARNALDER) { S.barn = [ar, 0, 0]; S.turn = 2; S.barnAnv = []; ut[ar] = [...new Set(teman.flatMap(t => [0, 1, 2].map(() => alla.get(valjBarn(null, t).id).niva)))].join(); }
    S.barn = [8, 0, 0]; ut.tema = teman.filter(t => valjBarn(null, t).tema === t).length + '/' + teman.length;
    S.barnAnv = []; const sedda = new Set(); for (let i = 0; i < barnPool().filter(f => barnPassar(f, 3)).length + 10; i++) { const b = valjBarn(null, 'Djur'); if (sedda.has(b.id)) { ut.igen = i; break; } sedda.add(b.id); S.barnAnv.push(b.id); }
    ut.sist = alla.get(S.barnAnv[S.barnAnv.length - 1]).niva; S.barnAnv = [];
    D.egna = ['e-kjzr03', 'e-1an76ng'].map(id => ({ id, kat:'Barn · Djur', niva:1, q:id, a:'Ja', fakta:'' }));
    ut.egen = D.egna.map(x => allaBarn().find(f => f.id === x.id).niva).join(); D.egna = [];
    ut.per = ALDRAR.map((t, i) => barnPool().filter(f => barnPassar(f, i + 1)).length);
    ut.prompt = [1, 3, 5].map(g => byggBarnPrompt(10, ['Djur'], g)).map(p => [/3–4 år/.test(p), /7–8 år/.test(p), /11–12 år/.test(p), /treåring/.test(p)].join()).join(' ');
    return ut; });
  console.log('  frågor per ålder:', r.per.join(', '), '· egen kategori för 8 år:', r.tema);
  kolla(r.grupper === '1122334455', 'tio åldrar i fem grupper');
  kolla([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].every(a => r[a] === String(Math.floor((a - 1) / 2))), 'varje ålder får bara sina frågor');
  kolla(r.igen === undefined && r.sist === 2, 'tar frågorna slut kommer den närmast lättare åldern, utan upprepning');
  kolla(r.egen === '1,2', 'egna frågor från förut är sorterade efter ålder');
  kolla(r.per.every(n => n >= 60), 'minst 60 frågor för varje ålder');
  kolla(r.prompt === 'true,false,false,true false,true,false,false false,false,true,false', 'Gemini får veta åldern');
  await tf.evaluate(() => { S.barn = [0, 8, 3]; S.turn = 0; S.dbl = S.dbl.map(() => []); S.spec = S.dbl.map(() => ({})); render(); }); await tryck('[data-act=start]');
  await tf.evaluate(() => { dubbelskydd = 0; S.turn = 0; render(); }); await tryck('#cell-0-0'); kolla(/Barnfråga/i.test(await tf.innerText('#modal')) && !/\b8 år/i.test(await tf.innerText('body')), 'åldern står varken vid spelaren eller på frågan'); await bild(tf, 'alder-2-fraga');
  await tf.evaluate(() => { S.open = null; VIEW = 'bank'; render(); }); kolla(/3–4 år: \d+/.test(await tf.innerText('main')) && await tf.locator('#gen-alder').count() === 1 && await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Frågebanken visar antalet per ålder'); await bild(tf, 'alder-3-banken');
  await h.klar();
});
