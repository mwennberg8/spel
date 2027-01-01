/* Knapplåset i Snabbast på knappen (2.44.0, Markus 2027-01-01): ingen kan trycka de första sekunderna av en fråga.
     node tv/test/las.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta({}), { tf, tv, tryck } = h, e = (f, a) => tf.evaluate(f, a);
  await tv.evaluate(() => { TvApp.knappar = (n, j) => { window.KN = JSON.parse(j); window.KNYCKEL = n; }; });
  await tryck('[data-act=variant][data-v=snabb]');
  for (const [i, n] of ['Alva', 'Bo', 'Cissi'].entries()) await tf.fill('#p' + i, n);

  /* Inställningen. Testerna har den av från början (hjalp.js), i spelet är den på med 8 sekunder. */
  await e(() => { REGELGRUND.las = true; VIEW = 'inst'; }); const vy = await e(() => [...document.querySelectorAll('[data-act=view]')].map(b => b.dataset.v)); await e(v => { VIEW = v; render(); }, vy.find(v => /inst/.test(v)) || 'inst');
  const rad = tf.locator('.instrad', { hasText:'Lås knapparna först' }); kolla(/8 s/.test(await rad.innerText()) && /På/.test(await rad.innerText()), 'på med 8 sekunder från början'); await rad.scrollIntoViewIfNeeded(); await h.bild(tf, 'las-1-installning');
  await rad.locator('[data-v="1"]').click(); await rad.locator('[data-v="1"]').click(); kolla(/10 s/.test(await rad.innerText()) && await e(() => lasSek()) === 10, 'plus ger 10');
  await e(() => { for (let i = 0; i < 30; i++) document.querySelector('[data-act=lassek][data-v="-1"]').click(); }); kolla(await e(() => lasSek()) === 1, 'aldrig under 1');
  await rad.locator('[data-act=regel]').click(); kolla(await e(() => lasSek()) === 0 && !await rad.locator('.lasval').count(), 'går att stänga av helt');
  await rad.locator('[data-act=regel]').click(); kolla(await e(() => lasSek()) === 1, 'och kommer ihåg sekunderna');
  kolla(await e(() => document.documentElement.scrollWidth <= innerWidth), 'inställningen ryms på 360 px');
  const satt = n => e(n => { const r = regler(); r.las = !!n; r.lassek = n || 8; lsSet('fk-regler', r); }, n);
  await satt(8); await e(() => { VIEW = null; render(); });

  const regel = async () => { await tryck('[data-act=visaregler]'); const t = await tf.innerText('.rules'); await tryck('[data-act=visaregler]'); return /låsta de första/.test(t); };
  kolla(!await regel(), 'utan barn nämner reglerna inget lås'); await tf.selectOption('#alder1', '6'); kolla(await regel(), 'med barn gör de det');
  await h.utanFoton(); await tryck('[data-act=start]'); await h.vy('plan');
  await e(() => { S.spec = [{}, {}, {}]; S.dbl = [[], [], []]; S.klipprutor = [[], [], []]; render(); window.act = d => { const b = document.createElement('button'); Object.assign(b.dataset, d); document.body.append(b); b.click(); b.remove(); }; });
  const knapp = i => e(i => window.act({ act:'knapp', s:String(i), tv:'1' }), i), snabb = () => e(() => S.open && S.open.snabb), spola = kvar => e(k => { T.left = k; }, kvar);
  await tryck('#cell-0-0'); await h.vy('fraga'); await vanta(200);
  kolla(h.lage.fraga.las === 22 && !h.lage.fraga.oppen && !h.lage.fraga.koa, 'tv:n får veta att knapparna är låsta');
  kolla(/Knapparna öppnas om\s*[78]/.test(await h.tvText()), 'tv:n räknar ned'); await h.bild(tv, 'las-2-tv'); await h.ryms('låst fråga');
  kolla(/öppnas om [78] s/i.test(await tf.innerText('#modal')) && !await tf.locator('#modal [data-act=knapp]').count(), 'telefonen som styr också, utan namnen att trycka på'); await h.bild(tf, 'las-3-styr');
  const kn = await tv.evaluate(() => [window.KN, window.KNYCKEL]); kolla(!kn[0].oppen && kn[0].las && kn[1] === '', 'tv-appens server tar inte emot tryck');
  const nat = await e(() => natLageData()); kolla(!nat.oppen && nat.las === 22 && nat.timer.left > 22, 'inte minidatorns heller');
  await knapp(1); await vanta(50); kolla(await snabb() == null, 'ett tryck som ändå kommer räknas inte');

  /* Spelarnas telefoner, båda sidorna. */
  for (const [sida, x] of [['tv/knapp.html?k=KN4P', kn[0]], ['knapp.html#127.0.0.1:9/abcdefgh23', nat]]) {
    const c = await h.b.newContext({ viewport:{ width:360, height:640 }, deviceScaleFactor:2, isMobile:true, hasTouch:true, serviceWorkers:'block' }), s = await c.newPage(); s.on('pageerror', f => h.fel.push(f.message));
    await s.route(/\/knapp[/?]/, () => {}); await s.goto(h.bas + sida); await s.evaluate(() => { varv++; });
    const ar = sida.startsWith('knapp'), text = () => s.evaluate(() => [document.getElementById('knapp').textContent, document.getElementById('under').textContent, kanTrycka()].join('|'));
    await s.evaluate(([x, n]) => { kontakt = 'ok'; lage = Object.assign({ oppnar:0 }, x, n ? { tid:klocka.nu() } : {}); jag = { i:1, n:x.spelare[1].n, antal:x.spelare.length }; tryckt = 0; if (n) ritaKort(); rita(); }, [x, ar]);
    const a = await text(); kolla(/^Vänta\|Fundera på svaret.*false$/.test(a), `${ar ? 'paddans' : 'tv:ns'} knappsida: ${a.split('|')[1]}`); await h.bild(s, 'las-4-' + (ar ? 'padda' : 'tv') + '-knapp');
    if (ar) { await vanta(1300); kolla(await text() !== a, 'och den räknar ned'); }
    kolla(await s.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'allt ryms'); await c.close();
  }

  /* Pausad klocka håller låset, sedan öppnas knapparna. */
  await e(() => timerStop()); await vanta(300); kolla(await e(() => arLast(S.open)), 'pausas klockan står låset still'); await e(() => { T.run = true; T.last = performance.now(); T.raf = requestAnimationFrame(tick); });
  await spola(22.3); await tills(() => h.lage.fraga.oppen, 'knapparna öppnas'); kolla(h.lage.fraga.las === 0 && h.lage.ljud && h.lage.ljud.namn === 'oppet', 'efter 8 sekunder öppnas de, med ett ljud');
  kolla(/Tryck om du kan!/.test(await h.tvText()) && await tv.evaluate(() => window.KN.oppen && !window.KN.las && !!window.KNYCKEL), 'på tv:n och hos servern'); await h.bild(tv, 'las-5-oppen');
  await knapp(1); await vanta(50); kolla(await snabb() === 1, 'då går det att trycka');
  await e(() => window.act({ act:'dres', v:'0', tv:'1' })); await vanta(80); kolla(await e(() => !arLast(S.open) && S.open.snabb == null) && h.lage.fraga.oppen, 'efter ett fel svar låses det inte igen');
  await e(() => window.act({ act:'undo' })); await vanta(80); kolla(await snabb() === 1, 'Ångra fungerar'); await e(() => window.act({ act:'undo' })); await vanta(80); kolla(await e(() => S.open.snabb == null && !arLast(S.open)), 'och låser inte');
  await e(() => window.act({ act:'nyfraga' })); await vanta(80); kolla(await e(() => arLast(S.open) && T.left > 29), 'en ny fråga i rutan är låst från början');
  await e(() => window.act({ act:'ingen', tv:'1' })); await e(() => window.act({ act:'ingen', tv:'1' })); await tills(() => e(() => !S.open || S.open.ingen || S.open.tvsvar), 'Ingen vet går under låset'); await e(() => { S.open = null; TVRES = null; render(); });

  /* Dubbel låser först när frågan syns. Gissningar och Turas om har inget lås. */
  await e(() => { S.dbl = S.dbl.map(() => ['1-0']); render(); }); await tryck('#cell-1-0'); await h.vy('dubbel'); await vanta(300); await e(() => window.act({ act:'dblgo' })); await h.vy('fraga'); kolla(await e(() => arLast(S.open) && T.left > 29), 'Dubbel: låst när frågan visas');
  await e(() => { S.open = null; render(); S.variant = 'tur'; render(); }); await tryck('#cell-2-0'); await h.vy('fraga'); kolla(await e(() => !arLast(S.open)) && !/öppnas om/.test(await h.tvText()), 'Turas om påverkas inte');
  await e(() => { S.open = null; S.variant = 'snabb'; S.barn = S.names.map(() => 0); render(); }); await tryck('#cell-4-0'); await h.vy('fraga'); await vanta(80); kolla(h.lage.fraga.oppen && !h.lage.fraga.las && !/öppnas om/i.test(await h.tvText()), 'bara vuxna med: inget lås');
  await knapp(0); await vanta(50); kolla(await snabb() === 0, 'och det går att trycka direkt'); await e(() => { S.open = null; S.barn[1] = 6; render(); }); await satt(0); await tryck('#cell-3-0'); await h.vy('fraga'); await vanta(80); kolla(h.lage.fraga.oppen && !h.lage.fraga.las, 'avstängt: det går att trycka direkt');
  await h.klar();
});
