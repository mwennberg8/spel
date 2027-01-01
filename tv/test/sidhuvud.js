/* Sidhuvudet: ikonerna för tv, Homey och inställningar uppe till höger och knapparna under.
     node tv/test/sidhuvud.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta(), { tf, tryck } = h, e = (f, x) => tf.evaluate(f, x);
  const matt = () => e(() => { const r = s => { const x = document.querySelector(s); if (!x) return null; const b = x.getBoundingClientRect(); return { v:b.left, h:b.right, o:b.top, n:b.bottom }; };
    return { titel:r('.brand'), text:(() => { const g = document.createRange(); g.selectNodeContents(document.querySelector('.brand')); const b = g.getBoundingClientRect(); return { h:b.right, hojd:b.height }; })(), ik:r('#ikoner'), rader:new Set([...document.querySelectorAll('#tools > button')].map(b => Math.round(b.getBoundingClientRect().top))).size, antal:document.querySelectorAll('#tools > button').length,
      kapad:[...document.querySelectorAll('#tools > button')].some(b => b.scrollWidth > b.clientWidth + 1), brett:document.documentElement.scrollWidth > innerWidth }; });
  await e(() => { S = fresh(['Lisa', 'Markus'], 2); render(); }); await tryck('[data-act=start]'); await h.vy('plan');
  for (const jul of ['av', 'pa']) for (const w of [320, 360, 412, 900]) {
    await tf.setViewportSize({ width:w, height:820 }); await e(v => { lsSet('fk-jul', v); render(); }, jul); await vanta(120); const m = await matt();
    kolla(m.text.h <= m.ik.v && Math.abs(m.ik.h - (w - 16)) < 2 && m.ik.o < m.titel.n, `ikonerna till höger om namnet på ${w} px${jul === 'pa' ? ' med jultema' : ''}`);
    kolla(m.antal === 3 && m.rader === 1 && !m.kapad && !m.brett, `tre knappar på en rad på ${w} px${jul === 'pa' ? ' med jultema' : ''}`);
  }
  await tf.setViewportSize({ width:360, height:780 }); await e(() => { lsSet('fk-jul', 'av'); render(); scrollTo(0, 0); }); await h.bild(tf, 'sidhuvud-1');
  kolla((await tf.innerText('#ikoner')).trim() === '' || !/tv|homey/i.test(await tf.innerText('#ikoner')), 'bara ikoner, ingen text');
  kolla(await tf.locator('#ikoner [data-v=tv].ok').count() === 1, 'tv-ikonen visar att tv:n är ansluten');
  await tryck('[data-act=skip]'); kolla((await matt()).rader === 1 && /Säker\?/.test(await tf.innerText('#tools')), 'frågan om man är säker får plats på raden'); await e(() => { confirmArm = null; render(); });
  await tryck('#ikoner [data-v=installningar]'); await tryck('#ins-fragor'); await h.bild(tf, 'sidhuvud-2'); kolla(await tf.locator('#main [data-v=bank]').count() === 1 && await tf.locator('#tools [data-v=bank]').count() === 0, 'Frågebanken ligger i inställningarna');
  await tryck('#main [data-v=bank]'); kolla(/Frågebanken/.test(await tf.innerText('main h2')), 'Frågebanken öppnas'); await h.bild(tf, 'sidhuvud-3');
  await tryck('#tools [data-v=installningar]'); kolla(/Inställningar/.test(await tf.innerText('main h2')), 'och går tillbaka till inställningarna');
  await tryck('#ikoner [data-v=installningar]'); kolla(await tf.locator('.board').count() === 1, 'ett tryck till på kugghjulet går till spelet');
  await tryck('#ikoner [data-v=homey]'); kolla(/Homey/.test(await tf.innerText('main h2')), 'Homey-ikonen öppnar anslutningen'); await tryck('#tools [data-v=""]');
  for (const [s, kl] of [['ok', 'ok'], ['wait', 'wait'], ['err', 'err']]) { await e(s => { HSTAT = s; render(); }, s); kolla(await tf.locator(`#ikoner [data-v=homey].${kl} .dot`).count() === 1, `Homey-ikonen visar läget ${s}`); }
  await e(() => { TVS = 'fel'; HSTAT = 'ok'; ritaResten(); }); await h.bild(tf, 'sidhuvud-4');
  await h.klar();
});
