/* Fler spelare än spelet började med: läget till tv:n och telefonerna ska gå att bygga på
   startsidan, och spelet ska gå att starta.
     node tv/test/spelare.js */
const { starta, kor, kolla, tills } = require('./hjalp.js');
kor(async () => {
  const h = await starta(), { tf, tryck } = h;
  for (const variant of ['snabb', 'tur']) {
    await tryck(`[data-act=variant][data-v=${variant}]`);
    while (await tf.locator('[data-act=pny]:not([disabled])').count()) { await tryck('[data-act=pny]'); }
    const n = await tf.evaluate(() => S.names.length);
    await tills(() => h.lage && h.lage.spelare.length === n && h.lage.snabb === (variant === 'snabb'), 'alla på tv:n');
    kolla(n === 8 && h.lage.spelare.every(s => s.p === 0 && s.ratt === 0) && await tf.evaluate(() => TVS === 'ok' && natLageData().spelare.every(s => s.p === 0)), variant + ': åtta spelare når tv:n och telefonerna från startsidan');
    while (await tf.locator('[data-act=pbort]:not([disabled])').count()) await tf.locator('[data-act=pbort]').last().click();
    await tills(() => h.lage.spelare.length === 2, 'två spelare'); kolla(true, variant + ': och färre går också');
  }
  while (await tf.locator('[data-act=pny]:not([disabled])').count()) await tryck('[data-act=pny]');
  await tryck('[data-act=start]'); await h.vy('plan'); kolla(h.lage.spelare.length === 8 && await tf.evaluate(() => S.rf.length === 8 && S.scores.length === 8), 'spelet startar med åtta');
  await h.klar();
});
