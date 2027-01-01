/* Spelplanen i liggande läge på en padda: allt ryms utan rullning, med och utan QR-kod, tv och egen knapp.
   I stående läge ska den vara som förut.
     node tv/test/plan.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
const NAMN = ['Markus', 'Anna', 'Lisa', 'Olle', 'Karin', 'Per', 'Gunilla', 'Alexander'];
kor(async () => {
  const h = await starta({ koppla:false }), { tf } = h;
  const spel = async (antal, variant, vad = '') => {
    await tf.evaluate(([n, v]) => { localStorage.setItem('fk-variant', v); KNAPPQR = false; S = fresh(n, 2); S.variant = v; render(); }, [NAMN.slice(0, antal), variant]);
    await h.tryck('[data-act=start]');
    await tf.evaluate(vad => { S.used[0] = ['0-0', '1-1']; S.scores = S.scores.map((x, i) => [300, -1100, 12400, 0][i % 4]);
      S.game.rounds[0][2].t = 'Loggor & varumärken'; S.game.rounds[0][3].t = 'Vetenskap & uppfinningar'; S.adjust = vad === 'justera'; snap('Rätt svar i Vetenskap');
      if (vad === 'slut') for (let c = 0; c < 6; c++) for (let r = 0; r < 5; r++) if (!isUsed(c, r)) S.used[0].push(c + '-' + r);
      natSlinga = async () => {}; natSkicka = () => {};
      if (vad === 'tv') { tvPost = async () => ({ ok:true, status:200 }); tvLyssna = () => {}; TVK = { ip:'192.168.1.9', port:8765, kod:'K7PD', pa:true, sist:Date.now() }; TVS = 'ok'; tvKnapp = true; } else TVK = null;
      if (vad === 'qr') { NAT = { st:'ok', fel:'', med:[0, 2] }; NATK = { bas:'https://gottskar.exempel.ts.net:8443', rum:'abcdefgh23', vard:'x' }; KNAPPQR = true; } render(); }, vad);
    await vanta(120);
  };
  const matt = () => tf.evaluate(() => { const r = [...document.querySelectorAll('#main > *, #main .cell, #main .cat, #main .seat, .planknappar button, .natruta > *, .huvud button, .brand')].map(e => [e.className, e.getBoundingClientRect()]).filter(x => x[1].width);
    const c = document.querySelector('.cell').getBoundingClientRect(), utanfor = r.filter(([n, b]) => b.bottom > innerHeight + .5 || b.right > innerWidth + .5 || b.top < 0 || b.left < 0).map(x => x[0]);
    const spill = [...document.querySelectorAll('.cat,.seat,.planknappar button,.natruta')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => 'spill:' + e.className);
    const barn = [...document.querySelectorAll('#main > *')].map(e => e.getBoundingClientRect()), krock = barn.some((a, i) => barn.some((b, j) => j > i && a.width && b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
    return { ute:utanfor.concat(spill, krock ? ['krock'] : []), rull:document.documentElement.scrollHeight - innerHeight, bred:document.documentElement.scrollWidth - innerWidth, h:Math.round(c.height), w:Math.round(c.width) }; });

  for (const [w, hojd] of [[1280, 800], [1280, 720], [1180, 750], [1024, 690], [1024, 600], [960, 540], [962, 501]]) {
    await tf.setViewportSize({ width:w, height:hojd });
    for (const [antal, variant, vad] of [[2, 'tur'], [4, 'snabb'], [8, 'snabb'], [4, 'snabb', 'qr'], [8, 'snabb', 'qr'], [4, 'snabb', 'tv'], [4, 'tur', 'justera'], [4, 'tur', 'slut']]) {
      await spel(antal, variant, vad); const m = await matt();
      kolla(!m.ute.length && m.rull <= 0 && m.bred <= 0 && m.h >= 30, `${w} × ${hojd}, ${antal} spelare${vad ? ', ' + vad : ''}: allt syns, rutorna är ${m.w} × ${m.h} ${m.rull > 0 ? 'rullar ' + m.rull : ''} ${m.ute.join(' | ')}`);
      if (antal === 4) await h.bild(tf, `plan-${w}x${hojd}-${vad || 'vanlig'}`, 100);
    }
  }
  /* Bildfrågan är den högsta rutan. Bilden får krympa så att knapparna under syns. */
  for (const [w, hojd] of [[1280, 752], [1024, 690], [960, 540]]) {
    await tf.setViewportSize({ width:w, height:hojd }); let finns = false;
    for (let i = 0; i < 25 && !finns; i++) { await spel(4, 'snabb'); await tf.evaluate(() => { S.dbl = S.dbl.map(() => []); S.spec = S.dbl.map(() => ({ '2-0':'bild' })); render(); }); await h.tryck('#cell-2-0'); await vanta(300); finns = await tf.locator('.bildram canvas').count() > 0; }
    await tills(() => tf.evaluate(() => { const c = document.querySelector('.bildram canvas'); return c && c.width > 100; }), 'bilden'); await vanta(100);
    const lang = await tf.evaluate(() => { const c = document.querySelector('.bildram canvas'), o = document.querySelector('.overlay'), q = document.querySelector('.qtext'), fore = [c.width, c.height, q.textContent, q.className]; c.width = c.height = 480;
      const r = INBYGGDA.filter(f => FRAGEFOTO.has(f.id)).filter(f => { q.textContent = f.q; q.classList.toggle('lang', f.q.length > 55); return o.scrollHeight > o.clientHeight; }).map(f => f.q); [c.width, c.height, q.textContent, q.className] = fore; malaBild(); return r; });
    kolla(!lang.length, `${w} × ${hojd}: alla frågor med bild ryms ` + lang.slice(0, 3));
    const m = await tf.evaluate(() => { const o = document.querySelector('.overlay'); return { rull:o.scrollHeight - o.clientHeight, bild:Math.round(document.querySelector('.bildram canvas').getBoundingClientRect().height) }; });
    kolla(m.rull <= 0 && m.bild >= 110, `${w} × ${hojd}: bildfrågan ryms, bilden är ${m.bild} hög ${m.rull > 0 ? 'rullar ' + m.rull : ''}`); await h.bild(tf, `plan-${w}x${hojd}-bildfraga`, 100);
  }
  await tf.setViewportSize({ width:800, height:1200 }); await spel(4, 'snabb'); const s = await matt();
  kolla(Math.abs(s.w / s.h - 4 / 3) < .02 && s.bred <= 0, 'stående läge är som förut');
  await h.klar();
});
