/* Lägga till och ta bort spelare mitt i ett spel: tv:n, telefonerna, poängen och turen följer med.
     node tv/test/bytspelare.js [mapp för skärmbilder] */
const hjalp = require('./hjalp.js'), { starta, kor, kolla, tills, vanta } = hjalp;
const PORT = 8794, hamta = (vag, o) => hjalp.hamta(PORT, vag, o);
kor(async () => {
  let slut = false;
  const server = await hjalp.tvServer(PORT);
  const h = await starta({ fore: async h => {
    await h.tv.exposeFunction('tillKnappar', (n, j) => server.skriv(`KNAPPAR ${n} ${j}`));
    await h.tv.addInitScript(p => { window.med = '[]'; Object.assign(window.TvApp, { info:() => JSON.stringify({ ip:'127.0.0.1', port:p, kod:'K7PD', knappkod:'KN4P' }), knappar:(n, j) => window.tillKnappar(n, j), knappsida(){}, kopplade:() => window.med }); }, PORT);
  } });
  h.stopp = () => { slut = true; server.stopp(); };
  const { tv, tf, tryck } = h, e = (f, x) => tf.evaluate(f, x);
  const tvNamn = () => h.lage.spelare.map(s => s.n + ' ' + s.p).join(', ');
  const spel = v => e(v => { lsSet('fk-jul', 'av'); S = fresh(['Markus', 'Lisa', 'Olle'], 2, [0, 0, 0]); S.variant = v; S.spec = [{}, {}]; render(); }, v);
  const lagg = async (n, a) => { await tf.fill('#splnamn', n); if (a) await tf.selectOption('#splalder', String(a)); await tryck('[data-act=splny]'); };
  const bort = async p => { await tryck(`[data-act=splbort][data-p="${p}"]`); await tryck(`[data-act=splbort][data-p="${p}"]`); };

  console.log('Innan spelet startar');
  await spel('tur'); await tryck('[data-act=pny]'); await tf.fill('#p3', 'Ella'); await tills(() => /Olle 0, Ella 0/.test(tvNamn()), 'Ella på tv:n'); kolla(/Ella/.test(await h.tvText()), 'en ny spelare syns direkt på tv:n');
  await tryck('[data-act=pbort][data-p="3"]'); await tills(async () => !/Ella/.test(await h.tvText()), 'Ella borta'); kolla(true, 'och försvinner direkt när den tas bort');

  console.log('Mitt i ett spel');
  await tryck('[data-act=start]'); await h.vy('plan'); await e(() => { S.scores = [300, -100, 500]; S.jokerAnv = [false, true, false]; S.turn = 0; S.used[0] = ['0-0']; commit(); });
  await tf.setViewportSize({ width:360, height:780 });
  kolla(await e(() => { const b = document.querySelector('[data-act=spelval]').getBoundingClientRect(); return b.bottom < innerHeight && b.height < 60; }), 'knappen syns utan att rulla på en telefon');
  await e(() => { INSOPPNA.add('fragor'); VIEW = 'installningar'; render(); }); await tryck('.instrad [data-act=spelval]'); kolla(await tf.locator('.spllista').count() === 1, 'den finns i inställningarna också'); await tryck('[data-act=splklar]'); await tryck('[data-act=spelval]'); await tf.locator('#splnamn').fill('El'); await e(() => { render(true); });
  kolla(await tf.inputValue('#splnamn') === 'El' && await e(() => document.activeElement.id === 'splnamn'), 'svar i bakgrunden stör inte den som skriver');
  await tryck('[data-act=splklar]'); kolla(await tf.locator('.spllista').count() === 1, 'ett namn som inte är tillagt försvinner inte tyst');
  await lagg('Ella', 7); await tills(() => tvNamn() === 'Markus 300, Lisa -100, Olle 500, Ella 0', 'Ella i spelet'); kolla(/Ella/.test(await h.tvText()) && h.lage.vy === 'plan', 'den nya spelaren syns direkt på tv:n och de andra har kvar sina poäng');
  kolla(await e(() => S.barn.join() === '0,0,0,7' && ans() === 1 && S.jokerAnv.join() === 'false,true,false,false' && S.used[0].join() === '0-0'), 'ålder, tur, jokrar och tagna rutor stämmer');
  await vanta(300); await h.bild(tf, 'byt-1-telefon'); await h.bild(tv, 'byt-2-tv');
  kolla(await e(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.domvy button,.domvy input,.domvy select')].every(b => { const r = b.getBoundingClientRect(); return r.right <= innerWidth && b.scrollWidth <= b.clientWidth + 1; })), 'rutan får plats på 360 px');
  await lagg('ella'); kolla(await e(() => S.names.length === 4), 'samma namn går inte att lägga till två gånger'); await tf.fill('#splnamn', '');
  await tryck('[data-act=splbort][data-p="1"]'); kolla(await e(() => S.names.length === 4) && /Säker/.test(await tf.innerText('.spllista')), 'det krävs två tryck för att ta bort'); await tryck('[data-act=splbort][data-p="1"]');
  await tills(() => tvNamn() === 'Markus 300, Olle 500, Ella 0', 'Lisa borta'); kolla(await e(() => S.names[ans()] === 'Olle' && S.barn.join() === '0,0,7' && S.jokerAnv.join() === 'false,false,false'), 'när den som skulle välja går ur går turen till nästa');
  await bort(0); await tills(() => tvNamn() === 'Olle 500, Ella 0', 'Markus borta'); kolla(await e(() => S.names[ans()] === 'Olle') && await tf.locator('[data-act=splbort]:disabled').count() === 2, 'turen ligger kvar, och två måste vara med');
  await tryck('[data-act=splklar]'); await tryck('#tools [data-act=undo]'); await tryck('#tools [data-act=undo]'); await tills(() => tvNamn() === 'Markus 300, Lisa -100, Olle 500, Ella 0', 'ångrat'); kolla(await e(() => S.names[ans()] === 'Lisa'), 'ångra tar tillbaka dem med poäng och tur');
  await tryck('[data-act=spelval]'); for (const n of ['A', 'B', 'C', 'D']) await lagg(n); kolla(await e(() => S.names.length === 8) && await tf.locator('#splnamn').count() === 0, 'högst åtta spelare'); await vanta(400); await h.bild(tf, 'byt-3-atta'); await h.bild(tv, 'byt-4-tv-atta'); await h.ryms('åtta spelare');
  kolla(await e(() => { const r = document.querySelector('[data-act=splklar]').getBoundingClientRect(); return r.bottom <= innerHeight; }), 'Klar syns även med åtta');
  await tryck('[data-act=splklar]'); await tryck('#cell-1-0'); await h.vy('fraga').catch(() => {}); kolla(await tf.locator('[data-act=spelval]').count() === 0 && await e(() => !!S.open), 'knappen är borta medan en fråga är öppen');
  await e(() => { VIEW = 'installningar'; render(); }); kolla(await tf.locator('.instrad [data-act=spelval]:disabled').count() === 1 && /så fort frågan är klar/.test(await tf.innerText('.insdelar')), 'inställningarna säger när det går'); await e(() => { VIEW = null; render(); });

  console.log('Telefonerna i Snabbast på knappen');
  await spel('snabb'); await tryck('[data-act=start]'); await h.vy('plan'); const G = [];
  for (const n of ['Lisa', 'Olle']) { const s = await (await h.b.newContext({ viewport:{ width:360, height:640 }, isMobile:true, hasTouch:true })).newPage(); s.setDefaultTimeout(6000); await s.goto(`http://127.0.0.1:${PORT}/?k=KN4P`); await s.locator('#namn button', { hasText:n }).click(); G.push(s); }
  await e(() => { S.scores = [100, 200, 300]; commit(); }); await tryck('[data-act=spelval]'); kolla(await tf.locator('#splalder').count() === 1, 'åldern går att välja även här');
  await bort(0); await lagg('Nils'); await tills(async () => (await Promise.all(G.map(s => s.evaluate(() => jag && jag.i)))).join() === '0,1', 'platserna på telefonerna', 9000);
  kolla((await G[0].innerText('#byt')).startsWith('Lisa') && (await G[1].innerText('#byt')).startsWith('Olle'), 'telefonerna följer med sin spelare när platserna ändras');
  const ny = await (await h.b.newContext({ viewport:{ width:360, height:640 } })).newPage(); await ny.goto(`http://127.0.0.1:${PORT}/?k=KN4P`); await ny.locator('#namn button', { hasText:'Nils' }).click(); kolla(await ny.evaluate(() => jag.i) === 2, 'den nya spelaren kan välja sitt namn på sin telefon');
  await tryck('[data-act=splklar]');
  await e(() => { bytSpelare([1, 2], { n:'Vera', alder:0 }); commit(); }); await tills(() => G[0].evaluate(() => jag === null), 'att telefonen släpper platsen', 9000); await vanta(500);
  kolla(await G[0].evaluate(() => jag === null) && (await G[1].innerText('#byt')).startsWith('Olle'), 'den som gått ur får välja namn igen och tar inte över någon annans plats');
  await h.klar();
});
