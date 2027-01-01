/* Inställningarna i avsnitt som fälls ut (2.45.0, Markus 2027-01-01).
     node tv/test/inst.js [mapp för skärmbilder] */
const { starta, kor, kolla } = require('./hjalp.js');
kor(async () => {
  const h = await starta({}), { tf, tryck } = h, e = (f, a) => tf.evaluate(f, a);
  const ryms = () => e(() => document.documentElement.scrollWidth <= innerWidth);
  await tryck('#ikoner [data-v=installningar]'); await h.bild(tf, 'inst-1-stangda');
  const namn = await tf.locator('.insdel h3 button').evaluateAll(l => l.map(b => b.id.slice(4)));
  kolla(namn.join() === 'fragor,typer,snabb,tur,ljud,avancerat', 'sex avsnitt, med Avancerat längst ner');
  kolla(!await tf.locator('.instrad').count() && await ryms(), 'alla är stängda från början');
  kolla(await e(() => document.querySelector('.insdelar').getBoundingClientRect().bottom < innerHeight), 'hela listan syns utan att rulla');
  const finns = {};
  for (const n of namn) {
    await tryck('#ins-' + n); kolla(await e(n => document.activeElement.id === 'ins-' + n && document.activeElement.getAttribute('aria-expanded') === 'true', n) && await ryms(), n + ' öppnas, behåller fokus och ryms');
    finns[n] = await tf.locator('.insdel.oppen .instrad > div:first-child > b').allInnerTexts(); await tf.locator('#ins-' + n).scrollIntoViewIfNeeded(); await h.bild(tf, 'inst-2-' + n); await tryck('#ins-' + n); kolla(!await tf.locator('.instrad').count(), 'och stängs');
  }
  kolla(JSON.stringify(finns.avancerat) === '["Homey","Gemini-nyckel"]', 'Homey och Gemini-nyckeln under Avancerat');
  kolla(Object.values(finns).flat().length === 19, 'alla 19 inställningar finns kvar');
  const nycklar = await e(() => { const namnen = ['fragor', 'typer', 'snabb', 'tur', 'ljud', 'avancerat']; namnen.forEach(k => INSOPPNA.add(k)); render(); return [...document.querySelectorAll('[data-act=regel]')].map(b => b.dataset.k).sort().join(); });
  kolla(nycklar === await e(() => Object.keys(REGELGRUND).filter(k => k !== 'lassek').sort().join()), 'varje regel har sin knapp');
  kolla(await e(() => document.querySelector('[data-act=jultema]').closest('.seg').offsetHeight < 60), 'valen för jultema ligger på en rad');
  /* Raden säger vad som gäller. */
  const rad = n => tf.innerText('#ins-' + n); kolla(/Alla på/.test(await rad('typer')), 'frågetyperna: alla på'); await tryck('[data-k=karta]'); kolla(/5 av 6 på/.test(await rad('typer')) && await e(() => !regler().karta), 'och 5 av 6 när en stängs av'); await tryck('[data-k=karta]');
  await tryck('[data-k=minus]'); kolla(/Inga minuspoäng/.test(await rad('snabb')), 'Snabbast säger till om minuspoängen'); await tryck('[data-k=minus]');
  await tf.fill('#gem-nyckel', 'prov-nyckel-som-inte-finns-123456789'); await tryck('[data-act=sparanyckel]'); kolla(await e(() => !!lsGet('fk-gemini', '')) && /En egen nyckel är sparad/.test(await tf.innerText('.nyckel')), 'nyckeln går att spara');
  await tryck('[data-act=view][data-v=homey]:not([data-ikon])'); kolla(await tf.locator('#h-id').count() === 1, 'Homey öppnas'); await tryck('#tools [data-v=installningar]'); kolla(await tf.locator('.insdel.oppen').count() === 6, 'och vägen tillbaka minns vad som var öppet');
  await tf.setViewportSize({ width:1280, height:800 }); await h.bild(tf, 'inst-3-platta'); kolla(await ryms(), 'ryms på en platta');
  await h.klar();
});
