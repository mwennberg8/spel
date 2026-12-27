/* Ljudfrågorna: klipp på 30 sekunder från Deezer. Delas av spelet (index.html), som hämtar
   adresserna, och tv-vyn (tv/index.html), som bara får en adress och spelar den.
   Inget sparas: klippen strömmas från Deezer varje gång. Listan står i klipplista.js. */
const Klipp = (() => {
  const ADRESS = /^https:\/\/[a-z0-9.-]+\.dzcdn\.net\/[^\s"'<>]+$/i;
  const HALLBAR = 8 * 60000;      /* adresserna går ut, så de hämtas på nytt i god tid */
  const adr = {}, ljud = {};      /* id -> { url, nar, st, urlNar } och id -> <audio> */
  let klar = () => {}, stopp = () => {}, fel = () => {}, hors = () => {}, omtag = 0, ram = null, ramKlar = false, ko = [], nu = null, miss = 0, vila = 0;

  /* Deezer svarar bara med ett skript (JSONP). Det körs i en egen ram utan rättigheter, så
     att det aldrig kommer åt spelet eller inloggningen till Homey. */
  const RAM = `<meta name="referrer" content="no-referrer"><script>
    addEventListener('message', e => {
      const id = Number(e.data); if (e.source !== parent || !(id > 0)) return;
      const n = 'k' + id, s = document.createElement('script'), svara = url => { parent.postMessage({ klipp:id, url }, '*'); s.remove(); };
      window[n] = d => svara(d && typeof d.preview === 'string' ? d.preview : '');
      s.onerror = () => svara(''); s.src = 'https://api.deezer.com/track/' + id + '?output=jsonp&callback=' + n; document.head.append(s);
    });
    parent.postMessage({ klipp:0 }, '*');
  <\/script>`;
  function fraga(id){
    if (!ram) {
      ram = document.createElement('iframe'); ram.setAttribute('sandbox', 'allow-scripts'); ram.hidden = true; ram.title = ''; ram.srcdoc = RAM;
      window.addEventListener('message', e => {
        const d = e.data; if (!ram || e.source !== ram.contentWindow || !d || typeof d.klipp !== 'number') return;
        if (!d.klipp) { ramKlar = true; ko.splice(0).forEach(x => ram.contentWindow.postMessage(x, '*')); return; }
        svar(d.klipp, d.url);
      });
      document.body.append(ram);
    }
    if (ramKlar) ram.contentWindow.postMessage(id, '*'); else ko.push(id);
  }
  function svar(id, url){
    const a = adr[id]; if (!a || a.st !== 'hamtar') return;
    clearTimeout(a.tid);
    if (typeof url === 'string' && ADRESS.test(url)) Object.assign(a, { url:a.ny ? url + '#' + ++omtag : url, st:'klar', nar:Date.now(), urlNar:Date.now(), ny:false }), miss = 0;      /* # gör adressen ny även om Deezer svarar likadant */
    else { Object.assign(a, { st:'fel', nar:Date.now() }); if (++miss >= 4) { miss = 0; vila = Date.now() + 60000; } }      /* Deezer går inte att nå: vänta en minut */
    klar(id);
  }
  /* ny: den gamla adressen dög inte. Ger false om det inte går att fråga nu. */
  function hamta(id, ny){
    const a = adr[id], alder = a ? Date.now() - a.nar : 0;
    if (ny && a && a.st === 'hamtar') { a.ny = true; a.url = ''; return true; }
    if (Date.now() < vila) return false;
    if (!ny && a && (a.st === 'hamtar' || a.st === 'klar' && alder < HALLBAR || a.st === 'fel' && alder < 60000)) return true;
    adr[id] = { st:'hamtar', nar:Date.now(), ny:!!ny, url:!ny && a && a.url || '', urlNar:a && a.urlNar || 0, tid:setTimeout(() => svar(id, ''), 8000) };
    fraga(id); return true;
  }
  /* En minuts marginal utöver HALLBAR, så att klippet hinner spelas klart. Går det inte att hämta en
     ny adress duger den gamla så länge den inte har gått ut. */
  const url = id => { const a = adr[id]; return a && a.url && Date.now() - a.urlNar < HALLBAR + 60000 ? a.url : ''; };
  /* Adressen gick inte att få tag på. Säger inget om ett klipp som redan är laddat eller hörs på tv:n. */
  const trasig = id => !!(adr[id] && adr[id].st === 'fel' && !url(id) && Date.now() - adr[id].nar < 60000);
  const ljudFel = id => !!(ljud[id] && ljud[id].trasig);

  /* Laddar klippet i förväg så att det börjar direkt. Med en ny adress laddas det om, om det inte redan
     är helt laddat: annars kan det sluta med en adress som har gått ut. */
  const heltLaddat = a => { try { return a.buffered.length > 0 && a.buffered.end(a.buffered.length - 1) >= a.duration - .5; } catch(e) { return false; } };
  /* Högst 16 klipp i minnet. De som omgången behöver får ligga kvar, och äldst går först. */
  let behov = new Set(), lopnr = 0;
  function rensa(id){
    const bort = Object.keys(ljud).map(Number).filter(k => k !== id && !behov.has(k) && !(nu && k === nu.id)).sort((x, y) => ljud[x].lopnr - ljud[y].lopnr);
    while (Object.keys(ljud).length >= 16 && bort.length) { const k = bort.shift(), a = ljud[k]; a.onerror = a.onplaying = null; a.removeAttribute('src'); delete ljud[k]; }
  }
  function laddaAlla(l){ behov = new Set(l.map(x => x[0])); l.forEach(([id, u]) => ladda(id, u)); }
  function ladda(id, u){
    if (!ADRESS.test(u)) return null;
    let a = ljud[id];
    if (a && a.adr !== u && (a.trasig || !(nu && nu.id === id) && !heltLaddat(a))) { a.onerror = a.onplaying = null; a.pause(); a.removeAttribute('src'); a = null; }
    if (!a) {
      rensa(id);
      a = ljud[id] = new Audio(); a.adr = u; a.lopnr = ++lopnr; a.preload = 'auto'; a.loop = true; a.src = u;
      a.onerror = () => { if (ljud[id] !== a) return; a.trasig = true; a.pause(); if (nu && nu.id === id) fel(id); };
      a.onplaying = () => { if (ljud[id] === a && nu && nu.id === id) hors(id); };
    }
    return a;
  }
  /* Får ljudet att följa läget: { id, url, nr, styrka 0–1, gar } eller null. Nytt nr = från början. */
  function folj(k){
    if (nu && (!k || k.id !== nu.id)) { const a = ljud[nu.id]; if (a) a.pause(); nu = null; }
    if (!k) return;
    const a = nu && ljud[k.id] && !ljud[k.id].trasig ? ljud[k.id] : ladda(k.id, k.url); if (!a) return;
    /* Gick sönder redan innan rutan öppnades. */
    if (a.trasig) { if (!nu || nu.nr !== k.nr) { nu = { id:k.id, nr:k.nr }; fel(k.id); } return; }
    if (!nu || nu.nr !== k.nr || nu.a !== a) { nu = { id:k.id, nr:k.nr, a }; a.vill = false; try { a.currentTime = 0; } catch(e) {} }
    a.volume = k.styrka > 0 && k.styrka <= 1 ? k.styrka : 1;
    if (!k.gar) { a.vill = false; if (!a.paused) a.pause(); }
    else if (!a.vill || a.paused && !a.nekad) { a.vill = true; a.nekad = false; const p = a.play(); if (p) p.catch(e => { if (e.name === 'NotAllowedError') { a.nekad = true; stopp(k.id); } }); }
  }
  const spelar = () => !!(nu && ljud[nu.id] && !ljud[nu.id].paused && !ljud[nu.id].trasig);
  return { hamta, url, trasig, ljudFel, ladda, laddaAlla, folj, spelar, tid:() => nu && ljud[nu.id] ? ljud[nu.id].currentTime : -1, narKlar:f => { klar = f; }, narNekad:f => { stopp = f; }, narFel:f => { fel = f; }, narHors:f => { hors = f; } };
})();
