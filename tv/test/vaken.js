/* Spelarnas telefoner håller skärmen tänd medan knappen är framme (2.35.0). Över http finns ingen wakeLock,
   och då spelas en film i stället. 127.0.0.1 räknas som säkert, så wakeLock tas bort för att prova det.
     node tv/test/vaken.js [mapp för skärmbilder] */
const hjalp = require('./hjalp.js'), { starta, kor, kolla, tills, vanta } = hjalp;
const PORT = 8796;
kor(async () => {
  const server = await hjalp.tvServer(PORT), h = await starta(); h.stopp = () => server.stopp();
  const lage = (o = {}) => server.skriv(`KNAPPAR ${nr++} ${JSON.stringify(Object.assign({ spelare:[{ n:'Markus', farg:'' }, { n:'Sara', farg:'' }], oppen:false, nyckel:'a' + nr, fran:0, forst:null, sparr:[], ko:[], egen:false, svar:null, slut:false, valjer:0, fraga:null }, o))}`);
  let nr = 1; lage();
  const sida = async (utan, hojd = 720) => {
    const c = await h.b.newContext({ viewport:{ width:360, height:hojd }, deviceScaleFactor:2, isMobile:true, hasTouch:true }), s = await c.newPage();
    if (utan) await c.addInitScript(() => { delete Navigator.prototype.wakeLock; });
    else await c.addInitScript(() => { window.las = 0; Object.defineProperty(Navigator.prototype, 'wakeLock', { configurable:true, value:{ request:async () => { window.las++; const l = new EventTarget(); l.released = false; l.release = async () => { l.released = true; l.dispatchEvent(new Event('release')); }; window.sista = l; return l; } } }); });
    s.setDefaultTimeout(5000); s.on('pageerror', e => h.fel.push(e.message)); await s.goto(`http://127.0.0.1:${PORT}/?k=KN4P`); return s;
  };
  const spelar = s => s.evaluate(() => { const v = document.querySelector('.vakenfilm'); return !!v && !v.paused && !v.ended; });

  console.log('Filmen, som på hemnätet');
  const s = await sida(true); await s.locator('.namn button').first().tap();
  await tills(() => spelar(s), 'filmen'); kolla(true, 'filmen startar när man väljer sitt namn');
  const v = await s.evaluate(() => { const e = document.querySelector('.vakenfilm'), r = e.getBoundingClientRect(); return { yta:r.width * r.height / innerWidth / innerHeight, tyst:e.muted || !e.volume, under:document.elementFromPoint(180, 300) !== e }; });
  kolla(v.yta > .95 && !v.tyst && v.under, 'den ligger i sidan, är stor nog, har ljudspår och är inte i vägen'); kolla(!await s.locator('#vakna').isVisible(), 'ingen uppmaning när skärmen hålls tänd');
  const t = () => s.evaluate(() => document.querySelector('.vakenfilm').currentTime); let ror = 0, f = await t(); for (let i = 0; i < 12; i++) { await vanta(250); const n = await t(); if (n !== f) ror++; f = n; } kolla(ror >= 9 && await spelar(s), 'den fortsätter spela runt');
  await s.evaluate(() => document.querySelector('.vakenfilm').pause()); await tills(() => spelar(s), 'igen', 6000); kolla(true, 'stannar den startar den igen av sig själv');

  console.log('Efter en omladdning');
  /* Som på Iphone: play() nekas tills man har tryckt på sidan. */
  await s.addInitScript(() => { const p = HTMLMediaElement.prototype.play; let ok = false; addEventListener('pointerup', () => { ok = true; }, true); HTMLMediaElement.prototype.play = function(){ return ok ? p.call(this) : Promise.reject(new DOMException('', 'NotAllowedError')); }; });
  await s.setViewportSize({ width:360, height:560 }); lage({ oppen:true, fran:5, valjer:-1, fraga:{ kat:'Engelska', poang:300, dubbel:false, q:'Vad heter "skottkärra" på engelska?', narm:null, se:'', bild:'' } });
  await s.reload(); await s.locator('#vakna').waitFor(); kolla(!await spelar(s), 'kräver webbläsaren ett tryck syns en rad om det'); await h.bild(s, 'vaken-1');
  kolla(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('knapp').getBoundingClientRect().bottom <= innerHeight), 'knappen ryms ändå på en liten telefon');
  await s.locator('#under').tap(); await tills(() => spelar(s), 'filmen efter ett tryck'); await tills(async () => !await s.locator('#vakna').isVisible(), 'raden borta'); kolla(true, 'ett tryck var som helst räcker');

  console.log('När spelet är slut');
  await s.evaluate(() => { const n = Date.now; window.hopp = 0; Date.now = () => n() + window.hopp; });
  lage({ slut:true }); await tills(async () => /slut/i.test(await s.innerText('#knapp')), 'slut'); kolla(await spelar(s), 'skärmen är tänd en stund till'); await s.evaluate(() => { window.hopp = 660000; }); await tills(async () => !await spelar(s), 'filmen stannar', 6000); kolla(!await s.locator('#vakna').isVisible(), 'efter tio minuter får telefonen somna');
  await s.evaluate(() => { window.hopp = 0; }); lage(); await tills(() => spelar(s), 'ny omgång', 7000); kolla(true, 'nytt spel tänder den igen');

  console.log('Med wakeLock');
  const w = await sida(false); await w.locator('.namn button').nth(1).tap(); await tills(() => w.evaluate(() => window.las === 1), 'låset'); await w.evaluate(() => window.sista.release()); await tills(() => w.evaluate(() => window.las === 2), 'nytt lås', 6000); kolla(!await w.locator('.vakenfilm').count(), 'släpps låset tas ett nytt');
  await h.klar();
});
