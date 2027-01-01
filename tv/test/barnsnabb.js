/* Barn i Snabbast på knappen (2.40.0): varannan fråga är en barnfråga, barnen turas om, och vuxna och äldre
   syskon får inte trycka då.
     node tv/test/barnsnabb.js [mapp för skärmbilder] */
const { starta, kor, kolla, tills, vanta } = require('./hjalp.js');
kor(async () => {
  const h = await starta({}), { tf, tv, tryck } = h, e = (f, a) => tf.evaluate(f, a);
  await tv.evaluate(() => { TvApp.knappar = (n, j) => { window.KN = JSON.parse(j); }; });
  await tryck('[data-act=variant][data-v=snabb]');
  for (const p of ['5', '4']) { const l = tf.locator(`[data-act=pbort][data-p="${p}"]`); if (await l.count()) await l.click(); }
  while (await tf.locator('[data-act=pbort]').count() < 4) await tryck('[data-act=pny]');
  for (const [i, n] of ['Markus', 'Elsa', 'Max', 'Karin'].entries()) await tf.fill('#p' + i, n);
  kolla(!/barnfråga/i.test(await tf.innerText('.spelarna')), 'utan barn står det inget om barnfrågor');
  await tf.selectOption('#alder1', '5'); await tf.selectOption('#alder2', '9');
  kolla(/Varannan fråga är en barnfråga/.test(await tf.innerText('.spelarna')), 'startsidan berättar om barnfrågorna'); await h.bild(tf, 'barn-1-start');
  await tryck('[data-act=visaregler]'); kolla(/Barn:/.test(await tf.innerText('.rules')), 'reglerna också'); await tryck('[data-act=visaregler]');
  await h.utanFoton(); await tryck('[data-act=start]'); await h.vy('plan');
  await e(() => { S.spec = [{}, {}, {}]; S.dbl = [[], [], []]; S.klipprutor = [[], [], []]; S.turn = 2; render(); });
  await e(() => { window.act = d => { const b = document.createElement('button'); Object.assign(b.dataset, d); document.body.append(b); b.click(); b.remove(); }; });
  const t = (act, o) => e(([act, o]) => window.act(Object.assign({ act }, o)), [act, o || {}]), knapp = i => t('knapp', { s:String(i), tv:'1' });
  const lage = () => e(() => { const o = S.open; return o && { snabb:o.snabb, ko:o.ko || [], sparr:o.sparr || [], barn:o.barn && o.barn.id, niva:o.barn && allaBarn().find(f => f.id === o.barn.id).niva, barnfor:o.barnfor, av:avdrag(o) }; });
  const oppna = async cell => { await e(() => { TVRES = null; render(); }); await tryck('#cell-' + cell); await h.vy('fraga'); await vanta(80); return lage(); };
  const stang = async () => { await t('ingen', { tv:'1' }); await tills(() => e(() => !S.open), 'stängs'); };

  /* Första frågan är Elsas, 5 år */
  let l = await oppna('0-0'); kolla(l.barn && l.barnfor === 1 && l.niva === 2, 'första frågan är en barnfråga för Elsa, 5 år');
  kolla(/Barnfråga 5 år/i.test(await tf.innerText('#modal')) && /Nu får Elsa trycka/i.test(await tf.innerText('#modal')), 'åldern och vem som får trycka står på telefonen som styr');
  await tills(async () => /Nu får Elsa trycka!/.test(await h.tvText()), 'tv-texten'); kolla(/Barnfråga/i.test(await h.tvText()) && await tv.locator('.stol.vila').count() === 3, 'och på tv:n, där de andra är nedtonade'); await h.bild(tv, 'barn-2-tv'); await h.bild(tf, 'barn-2-telefon'); await h.ryms('barnfrågan');
  const kn = await tv.evaluate(() => window.KN), nat = await e(() => natLageData());
  for (const [vad, x] of [['tv-appen', kn], ['minidatorn', nat]]) kolla(x.sparr.join() === '0,2,3' && x.vila.join() === '0,2,3' && x.far === 'Elsa' && /^Barnfråga · /.test(x.fraga.kat), vad + ' får veta vilka som inte får trycka');
  for (const [sida, x] of [['tv/knapp.html?k=KN4P', kn], ['knapp.html#127.0.0.1:9/abcdefgh23', nat]]) {
    const c = await h.b.newContext({ viewport:{ width:360, height:640 }, deviceScaleFactor:2, isMobile:true, hasTouch:true, serviceWorkers:'block' }), s = await c.newPage(); s.on('pageerror', f => h.fel.push(f.message));
    await s.route(/\/knapp[/?]/, () => {}); await s.goto(h.bas + sida); await s.evaluate(() => { varv++; });
    const visa = (x, i, ar) => s.evaluate(([x, i, n]) => { kontakt = 'ok'; lage = Object.assign({ oppnar:0 }, x); jag = { i, n:x.spelare[i].n, antal:x.spelare.length }; tryckt = 0; if (n) ritaKort(); rita(); return [document.getElementById('knapp').textContent, document.getElementById('under').textContent, kanTrycka()].join('|'); }, [x, i, ar]);
    const ar = sida.startsWith('knapp');
    kolla(await visa(x, 0, ar) === 'Vänta|Nu får Elsa trycka.|false', sida.split('?')[0].split('#')[0] + ': den vuxna kan inte trycka'); await h.bild(s, 'barn-3-vuxen' + (ar ? '-padda' : ''));
    kolla(/^Tryck!\|.*true$/.test(await visa(x, 1, ar)), 'men Elsa kan'); await h.bild(s, 'barn-3-elsa' + (ar ? '-padda' : ''));
    kolla(/^Du var först!/.test(await visa(Object.assign({}, x, { forst:1 }), 1, ar)), 'och ser att hon var först'); await c.close();
  }
  for (const i of [0, 2, 3]) await knapp(i); kolla((await lage()).snabb == null, 'vuxna och storebror kommer inte åt knappen');
  kolla(await tf.locator('#modal [data-act=knapp]').count() === 1, 'den som styr kan bara trycka åt Elsa');
  /* 2.40.1: efter 8 sekunder gäller allas tryck, men det syns inte. */
  await e(() => { T.left = 22.6; }); await vanta(250); kolla(!await e(() => S.open.slappt), 'inte före 8 sekunder'); await t('timer'); await vanta(700); kolla(!await e(() => S.open.slappt), 'och inte medan klockan är pausad'); await t('timer');
  const tvFore = await h.tvText(); await tills(() => e(() => S.open.slappt), 'släppt'); await vanta(200);
  for (const [vad, x] of [['tv-appen', await tv.evaluate(() => window.KN)], ['minidatorn', await e(() => natLageData())]]) kolla(!x.sparr.length && !(x.ute || []).length && x.vila.join() === '0,2,3' && x.far === 'Elsa', vad + ' tar emot allas tryck efter 8 sekunder, och visar samma sak som förut');
  kolla(/Nu får Elsa trycka!/.test(await h.tvText()) && await tv.locator('.stol.vila').count() === 3, 'tv:n ser likadan ut');
  kolla((await tf.locator('#modal [data-act=knapp]').allInnerTexts()).join() === 'Elsa,Markus,Max,Karin', 'den som styr kan trycka åt alla, och Elsa står kvar överst'); await h.ryms('efter 8 sekunder');
  await knapp(3); l = await lage(); kolla(l.snabb === 3 && l.av > 0 && await e(() => T.dur) === 10, 'en vuxen kan vara först, med vanlig svarstid och vanligt minus'); await t('undo'); await vanta(80); kolla((await lage()).snabb == null, 'Ångra öppnar frågan igen');
  await e(() => { delete S.open.slappt; T.left = 30; render(); });
  await knapp(1); l = await lage(); kolla(l.snabb === 1 && l.av === 0 && await e(() => T.dur) === 20, 'Elsa var först, har 20 sekunder på sig och riskerar inga poäng');
  await knapp(0); kolla(!(await lage()).ko.length, 'ingen vuxen kan ställa sig i kön');
  await t('dres', { v:'0', tv:'1' }); await tills(() => e(() => !S.open), 'stängs'); kolla(await e(() => S.scores.join()) === '0,0,0,0', 'var det fel stängs frågan utan minuspoäng');

  l = await oppna('0-1'); kolla(!l.barn && l.barnfor == null && l.av > 0, 'andra frågan är för alla, med minuspoäng'); await knapp(3); kolla((await lage()).snabb === 3, 'och då kan vuxna trycka'); await t('dres', { v:'1', tv:'1' });
  kolla(!await tv.locator('.stol.vila').count(), 'ingen är nedtonad');
  /* Tredje är Max, 9 år. Elsa är yngre och får också försöka. */
  l = await oppna('1-0'); kolla(l.barnfor === 2 && l.niva === 4, 'tredje frågan är en barnfråga för Max, 9 år');
  kolla((await e(() => tvLageData().fraga)).far === 'Elsa och Max', 'Elsa får också försöka');
  await knapp(0); await knapp(2); await knapp(1); l = await lage(); kolla(l.snabb === 2 && l.ko.join() === '1', 'Max var först och Elsa står i kön');
  await t('dres', { v:'0', tv:'1' }); kolla((await lage()).snabb === 1, 'var det fel är det Elsas tur'); await t('undo'); await vanta(60); kolla((await lage()).snabb === 2, 'Ångra går tillbaka');
  const poang = await e(() => S.scores[2]); await t('dres', { v:'1', tv:'1' }); await vanta(60); kolla(await e(() => S.scores[2]) > poang && await e(() => ans()) === 2, 'rätt ger poängen, och Max väljer nästa ruta');
  await oppna('1-1'); await stang();
  l = await oppna('2-0'); kolla(l.barnfor === 1, 'sedan är det Elsas tur igen'); const forra = l.barn;
  await t('nyfraga'); await vanta(60); l = await lage(); kolla(l.barn && l.barn !== forra && l.barnfor === 1 && l.niva === 2 && !l.sparr.length, 'Redan fått ger en ny barnfråga för samma barn'); await stang();
  kolla(await e(() => new Set(S.barnAnv).size === S.barnAnv.length), 'ingen barnfråga kommer två gånger');
  /* En bild som inte går att visa blir en vanlig fråga i samma ordning, och Dubbel fungerar med barnfrågor. */
  await e(() => { S.barnNr = 2; S.dbl = S.dbl.map(() => ['2-1']); render(); }); await e(() => { TVRES = null; render(); }); await tryck('#cell-2-1'); await h.vy('dubbel'); await t('dblgo'); await h.vy('fraga'); kolla((await lage()).barnfor === 2 && await e(() => tvLageData().fraga.vila.join()) === '0,3', 'Dubbel med barnfråga'); await stang();
  /* En spelare till mitt i spelet får ange ålder. */
  await e(() => { TVRES = null; SPELVAL = { namn:'Olle', alder:0 }; render(); }); await tf.selectOption('#splalder', '4'); await tryck('[data-act=splny]'); kolla(await e(() => S.barn.join()) === '0,5,9,0,4', 'ett barn kan komma med mitt i spelet'); await e(() => { SPELVAL = null; render(); });
  /* Bara barn med: alla frågor är barnfrågor. */
  await e(() => { S.barn = [6, 5, 9, 11, 4]; S.barnNr = 0; render(); });
  const vilka = []; for (const c of ['3-0', '3-1', '3-2', '3-3', '3-4', '4-0']) { vilka.push((await oppna(c)).barnfor); await stang(); } kolla(vilka.join() === '0,1,2,3,4,0', 'bara barn med: alla frågor är barnfrågor och barnen turas om');
  /* Turas om är som förut. */
  await e(() => { S.variant = 'tur'; S.barn = [0, 5, 9, 0, 4]; S.turn = 0; TVRES = null; render(); }); await tryck('#cell-4-1'); await h.vy('fraga'); l = await lage(); kolla(l.barn && l.barnfor == null && l.niva === 2, 'Turas om: Elsa får sin barnfråga när det är hennes tur');
  await h.klar();
});
