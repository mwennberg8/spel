/* Svaret på originalspråket (2.46.0, Markus 2027-01-01): De dödas dag (Día de los Muertos).
     node tv/test/original.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta({}), { tf, tv, tryck } = h, e = (f, a) => tf.evaluate(f, a);
  const m = (q, a) => e(([q, a]) => medOriginal(q, a), [q, a]), lika = async (q, a, v) => { const r = await m(q, a); kolla(r === v, `${a} blir ${r}`); };
  await lika('Vad heter högtiden?', 'De dödas dag', 'De dödas dag (Día de los Muertos)');
  await lika('Vad heter filmen?', 'Sagan om ringen (Härskarringen)', 'Sagan om ringen (Härskarringen, The Lord of the Rings)');
  await lika('Vad heter tornet på bilden?', 'Eiffeltornet, Paris', 'Eiffeltornet, Paris (La tour Eiffel)');
  await lika('Vad heter Disneyfilmen om Elsa?', 'Frost', 'Frost (Frozen)'); await lika('Vad syns på gräset en kall morgon?', 'Frost', 'Frost');
  await lika('Vem studsar i Nalle Puh?', 'Tiger', 'Tiger (Tigger)'); await lika('Vilket kattdjur är störst?', 'Tiger', 'Tiger');
  await lika('Vilken låt vann Melodifestivalen?', 'Tusen och en natt', 'Tusen och en natt'); await lika('Vilken sprit görs av sockerrör?', 'Rom', 'Rom'); await lika('Vilka hjältar har pyjamas?', 'Pyjamashjältarna', 'Pyjamashjältarna (PJ Masks)');
  await lika('Vad heter Donald Duck på svenska?', 'Kalle Anka', 'Kalle Anka'); await lika('Vilket land?', 'Japan', 'Japan');
  await lika('Vilken högtid?', 'De dödas dag (Día de los Muertos)', 'De dödas dag (Día de los Muertos)');
  await lika('Vad kallas hörnfogen med kilformade tappar?', 'Laxstjärt (sinkning)', 'Laxstjärt (sinkning, dovetail)'); await lika('Vad visades på bild 2019?', 'Ett svart hål', 'Ett svart hål (black hole)');
  await lika('Vad får barnen på påskafton?', 'Påskägg', 'Påskägg'); await lika('Vad är det svenska ordet för touchscreen?', 'Pekskärm', 'Pekskärm');
  const t = await e(() => { const fel = []; let n = 0;
    const O = new Set(Object.keys(ORIGINALNAMN).map(svarNyckel)); Object.keys(BEGREPP).flatMap(a => a.split('|')).forEach(a => { if (O.has(svarNyckel(a))) fel.push('dubbel: ' + a); });
    [...Object.entries(ORIGINALNAMN), ...Object.entries(BEGREPP)].forEach(([a, o]) => { if (Array.isArray(o) ? o.length % 2 || o.some((x, i) => i % 2 ? !(x instanceof RegExp) : !x) : !o) fel.push(a); });
    [...allaVuxna(), ...allaBarn()].forEach(f => { const o = medOriginal(f.q, f.a); if (o !== f.a) { n++; if (svarNyckel(o) !== svarNyckel(f.a) || /\).*\(/.test(o)) fel.push(o); } }); return { fel, n }; });
  kolla(!t.fel.length, 'listan är hel och svaret jämförs som förut ' + t.fel.join(' | ')); kolla(t.n > 100, `${t.n} inbyggda frågor får originalet`);

  /* I spelet: värdens telefon, tv:n, resultatet och den som svarar på sin egen telefon. */
  await tryck('[data-act=variant][data-v=snabb]');
  for (const [i, n] of ['Alva', 'Bo', 'Cissi'].entries()) await tf.fill('#p' + i, n);
  await h.utanFoton(); await tryck('[data-act=start]'); await h.vy('plan');
  await e(() => { S.spec = [{}, {}, {}]; S.dbl = [[], [], []]; S.klipprutor = [[], [], []];
    const f = a => allaVuxna().find(x => x.a === a), c = curRound().cats; [['De dödas dag', 0], ['Harry Potter och de vises sten', 1]].forEach(([a, i]) => { const x = f(a); c[i].q[0] = [x.q, x.a, x.id]; }); render();
    window.act = d => { const b = document.createElement('button'); Object.assign(b.dataset, d); document.body.append(b); b.click(); b.remove(); }; });
  await tryck('#cell-0-0'); await h.vy('fraga'); kolla(!/Muertos/.test(JSON.stringify(h.lage)), 'originalet skickas inte till tv:n före svaret');
  await e(() => window.act({ act:'knapp', s:'1', tv:'1' })); await h.visaSvar();
  kolla(/Svar: De dödas dag \(Día de los Muertos\)/.test(await tf.innerText('#modal')), 'telefonen som styr visar båda'); await h.bild(tf, 'original-1-styr');
  await tryck('[data-act=dres][data-v="1"]'); await tills(async () => /De dödas dag \(Día de los Muertos\)/.test(await h.tvText()), 'svaret på tv:n'); kolla(true, 'tv:n visar båda'); await h.ryms('svaret'); await h.bild(tv, 'original-2-tv');
  await e(() => { TVRES = null; render(); }); await tryck('#cell-1-0'); await h.vy('fraga');
  await e(() => window.act({ act:'knapp', s:'2', tv:'1' })); await e(() => { S.open.egen = true; render(); }); await tills(() => h.lage.fraga.svar, 'svaret till den som svarar');
  kolla(/^Harry Potter och de vises sten \(Harry Potter and the Philosopher’s Stone\)$/.test(h.lage.fraga.svar.a), 'den som svarar ser båda på sin telefon');
  kolla(await e(() => ledtrad(fragaI(S.open)[1]).length === oppenFraga(S.open)[1].length), 'jokerns ledtråd röjer inte originalet');
  await e(() => { S.open.egen = false; render(); }); await h.visaSvar(); await tryck('[data-act=dres][data-v="1"]');
  await tills(async () => /Philosopher/.test(await h.tvText()), 'det långa svaret'); await h.ryms('ett långt svar'); await h.bild(tv, 'original-3-langt');
  await h.klar();
});
