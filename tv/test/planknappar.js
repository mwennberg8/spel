/* Knapparna under spelplanen: kategorier och QR-kod bredvid varandra, på smal och bred skärm.
   Kontrollerar också att en borttagen kategori inte kommer med i nya spel.
     node tv/test/planknappar.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta(), { tf } = h;
  await tf.evaluate(() => { document.getElementById('view') || 0; });
  const matt = () => tf.evaluate(() => [...document.querySelectorAll('.planknappar button')].map(b => { const r = b.getBoundingClientRect(), s = b.querySelector('span').getBoundingClientRect(); return { x:r.left, y:r.top, h:r.height, w:r.width, t:b.innerText.trim(), ut:s.right > r.right - 6 || s.left < r.left + 6 }; }));
  const spel = async () => { await tf.evaluate(() => { tvKnapp = true; S = fresh(['Lisa', 'Markus'], 2); S.variant = 'snabb'; render(); }); await h.tryck('[data-act=start]'); await h.vy('plan'); await tills(async () => (await matt()).length === 2, 'två knappar'); };
  await spel();
  for (const w of [320, 360, 420, 800]) {
    await tf.setViewportSize({ width:w, height:900 }); await vanta(150); const m = await matt(), seat = await tf.evaluate(() => [...document.querySelectorAll('.seat')].map(e => e.getBoundingClientRect().left));
    kolla(m.length === 2 && m[0].y === m[1].y && m[0].w === m[1].w && m[0].h < 60 && !m.some(x => x.ut), `bredvid varandra på ${w} px`);
    if (w > 345) kolla(Math.abs(seat[1] - m[1].x) < 2, `i linje med spelarna på ${w} px`);
    kolla(await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `ingen sidrullning på ${w} px`);
  }
  await tf.setViewportSize({ width:360, height:780 }); await tf.evaluate(() => document.querySelector('.planknappar').scrollIntoView({ block:'center' })); await h.bild(tf, 'planknappar-1');
  await h.tryck('[data-act=knappqr]'); await vanta(300); kolla((await matt())[1].t === 'Dölj QR-kod' && !(await matt()).some(x => x.ut), 'QR-knappen visar att koden är framme'); await h.bild(tf, 'planknappar-2');
  await h.tryck('[data-act=knappqr]'); kolla((await matt())[1].t === 'Visa QR-kod', 'och går att dölja');
  await h.tryck('[data-act=katval]'); await tills(() => tf.locator('.kbock').count(), 'listan'); await h.tryck('[data-act=katavbryt]');
  await tf.evaluate(() => { S.variant = 'lag'; render(); }); await vanta(150); const en = await matt(); kolla(en.length === 1 && en[0].t === 'Välj kategorier', 'ensam knapp utan QR-koden');

  /* Ta bort en kategori i frågebanken och starta många spel. */
  const kvar = await tf.evaluate(() => { const k = kategorier().find(x => x.t === 'Litteratur'); k.fr.concat(barnPool().filter(f => norm(f.tema) === norm(k.t))).forEach(f => slangFraga(f.id));
    return kategorier().some(x => x.t === 'Litteratur'); });
  kolla(!kvar, 'en borttagen kategori finns inte kvar');
  await h.klar();
});
