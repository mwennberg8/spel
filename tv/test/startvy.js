/* Startvyn: spelarna, ordningen, spelsättet och startknappen på telefon och padda.
     node tv/test/startvy.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta(), { tf, tryck } = h, e = (f, x) => tf.evaluate(f, x), namn = () => e(() => [...document.querySelectorAll('.orow input')].map(x => x.value).join());
  const lagg = (v, n) => e(([v, n]) => { lsSet('fk-jul', 'av'); S = fresh(['Markus', 'Lisa', 'Ella', 'Olle', 'Nils', 'Farmor'].slice(0, n), 2, [0, 0, 10, 7, 4, 0].slice(0, n)); S.variant = v; render(); scrollTo(0, 0); }, [v, n]);
  const fel = () => e(() => { const ut = []; if (document.documentElement.scrollWidth > innerWidth) ut.push('sidrullning');
    document.querySelectorAll('.setup button,.setup select,.setup h2').forEach(b => { const r = b.getBoundingClientRect(); if (r.right > innerWidth - 8 || b.scrollWidth > b.clientWidth + 1) ut.push((b.innerText || b.id).slice(0, 20)); });
    document.querySelectorAll('.orow').forEach(r => { const y = [...r.querySelectorAll(':scope > .obtn')].map(b => b.getBoundingClientRect()); if (y.some(b => Math.abs((b.top + b.bottom) / 2 - (y[0].top + y[0].bottom) / 2) > 2)) ut.push('rad'); }); return ut.join(' | '); });
  for (const w of [320, 360, 412, 1000]) { await tf.setViewportSize({ width:w, height:820 });
    for (const v of ['tur', 'snabb']) { await lagg(v, 6); await vanta(80); const f = await fel(); kolla(!f, `${v} får plats på ${w} px${f ? ': ' + f : ''}`); }
    kolla(await e(() => { const r = document.querySelector('[data-act=start]').getBoundingClientRect(); return r.bottom <= innerHeight && r.top > 0; }), `startknappen syns utan att rulla på ${w} px`);
    await tryck('[data-act=ordna]'); const f = await fel(); kolla(!f, `ordningen får plats på ${w} px${f ? ': ' + f : ''}`); await tryck('[data-act=ordna]'); }
  await h.bild(tf, 'startvy-padda'); await tf.setViewportSize({ width:360, height:780 });
  await lagg('tur', 3); await h.bild(tf, 'startvy-1'); await e(() => scrollTo(0, 9999)); await vanta(80);
  kolla(await e(() => { const a = document.querySelector('.sattet').getBoundingClientRect(), b = document.querySelector('[data-act=start]').getBoundingClientRect(); return a.bottom <= b.top; }), 'startknappen täcker inget längst ner');

  kolla(await e(() => document.querySelector('.omgval').getBoundingClientRect().bottom <= document.querySelector('.varval').getBoundingClientRect().top), 'omgångarna ligger ovanför spelvarianterna');
  for (const i of [0, 1, 2]) { await tf.click('#p' + i); await vanta(60);
    kolla(await e(i => { const x = document.getElementById('p' + i), r = x.closest('.orow'); return getComputedStyle(x).outlineStyle === 'none' && getComputedStyle(r).boxShadow.includes('inset') && document.querySelectorAll('.orow:has(input:focus)').length === 1; }, i), `hela raden markeras när man skriver namn ${i + 1}`); if (i !== 1) await h.bild(tf, 'startvy-namn-' + i); }

  console.log('Ordning');
  await tryck('[data-act=ordna]'); await tf.fill('#p0', 'Maja'); await h.bild(tf, 'startvy-2');
  kolla(await tf.locator('.barnbtn').count() === 0 && await tf.locator('[data-act=pned]').count() === 3, 'pilarna visas i stället för ålder och kryss');
  await tryck('[data-act=pned][data-p="0"]'); kolla(await namn() === 'Lisa,Maja,Ella', 'en spelare flyttas ner och ett nytt namn följer med');
  kolla(await e(() => document.activeElement.dataset.act === 'pned' && document.activeElement.dataset.p === '1'), 'pilen behåller fokus så att tangentbordet inte kommer upp');
  await tryck('[data-act=pned][data-p="1"]'); kolla(await namn() === 'Lisa,Ella,Maja' && await e(() => S.barn.join()) === '0,10,0', 'åldern följer med namnet');
  await tryck('[data-act=pblanda]'); kolla((await namn()).split(',').sort().join() === 'Ella,Lisa,Maja', 'ordningen går att blanda');
  await tryck('[data-act=ordna]'); kolla(await tf.locator('.barnbtn').count() === 3, 'Klar visar åldern igen');
  await tryck('[data-act=pny]'); kolla(await e(() => document.activeElement.id) === 'p3', 'en ny spelare kan skrivas in direkt'); await tryck('[data-act=pbort][data-p="3"]'); kolla(await tf.locator('.orow').count() === 3, 'och tas bort');

  console.log('Figurer och frågebanken');
  await e(() => { const r = regler(); if (!r.figurer) { const b = document.createElement('button'); INSOPPNA.add('ljud'); VIEW = 'installningar'; render(); document.querySelector('[data-act=regel][data-k=figurer]').click(); VIEW = null; render(); } });
  await tills(() => tf.locator('.figbtn').count(), 'figurerna'); await tryck('.figbtn'); const f = await fel(); kolla(!f && await tf.locator('.figval').count() === 1, `figurvalet får plats${f ? ': ' + f : ''}`); await h.bild(tf, 'startvy-3');
  await e(() => { D.spelade = new Set(pool().slice(20).map(f => f.id)); render(); }); kolla(/Bara 20 frågor är ospelade/.test(await tf.innerText('.sattet')), 'säger till när frågorna inte räcker'); await e(() => { D.spelade = new Set(); render(); });
  await tryck('[data-act=start]'); await h.vy('plan'); kolla(await e(() => S.names.length === 3 && !ORDNA), 'spelet startar');
  await h.klar();
});
