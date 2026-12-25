/* Ljudfrågorna: klipp på 30 sekunder från Deezer. Delas av spelet (index.html), som hämtar
   adresserna, och tv-vyn (tv/index.html), som bara får en adress och spelar den.
   Inget sparas: klippen strömmas från Deezer varje gång. Listan står i klipplista.js. */
const Klipp = (() => {
  const ADRESS = /^https:\/\/[a-z0-9.-]+\.dzcdn\.net\/[^\s"'<>]+$/i;
  const HALLBAR = 8 * 60000;      /* adresserna går ut, så de hämtas på nytt i god tid */
  const adr = {}, ljud = {};      /* id -> { url, nar, st } och id -> <audio> */
  let klar = () => {}, stopp = () => {}, ram = null, ramKlar = false, ko = [], nu = null, miss = 0, vila = 0;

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
    if (typeof url === 'string' && ADRESS.test(url)) Object.assign(a, { url, st:'klar', nar:Date.now() }), miss = 0;
    else { Object.assign(a, { st:'fel', nar:Date.now() }); if (++miss >= 4) { miss = 0; vila = Date.now() + 60000; } }      /* Deezer går inte att nå: vänta en minut */
    klar(id);
  }
  function hamta(id){
    if (Date.now() < vila) return;
    const a = adr[id], alder = a ? Date.now() - a.nar : 0;
    if (a && (a.st === 'hamtar' || a.st === 'klar' && alder < HALLBAR || a.st === 'fel' && alder < 60000)) return;
    adr[id] = { st:'hamtar', nar:Date.now(), url:a && a.url || '', tid:setTimeout(() => svar(id, ''), 8000) };
    fraga(id);
  }
  /* En minuts marginal utöver HALLBAR, så att klippet hinner spelas klart. */
  const url = id => { const a = adr[id]; return a && a.url && a.st !== 'fel' && Date.now() - a.nar < HALLBAR + 60000 ? a.url : ''; };
  const trasig = id => !!(adr[id] && adr[id].st === 'fel' && Date.now() - adr[id].nar < 60000 || ljud[id] && ljud[id].trasig);

  /* Laddar klippet i förväg så att det börjar direkt. */
  function ladda(id, u){
    if (!ADRESS.test(u)) return null;
    let a = ljud[id];
    if (!a || a.trasig) {
      const andra = Object.keys(ljud).filter(k => !nu || +k !== nu.id); if (andra.length > 11) { ljud[andra[0]].removeAttribute('src'); delete ljud[andra[0]]; }
      a = ljud[id] = new Audio(); a.preload = 'auto'; a.loop = true; a.src = u;
      a.onerror = () => { if (ljud[id] !== a) return; a.trasig = true; klar(id); };
    }
    return a;
  }
  /* Får ljudet att följa läget: { id, url, nr, styrka 0–1, gar } eller null. Nytt nr = från början. */
  function folj(k){
    if (nu && (!k || k.id !== nu.id)) { const a = ljud[nu.id]; if (a) a.pause(); nu = null; }
    if (!k) return;
    const a = nu && ljud[k.id] && !ljud[k.id].trasig ? ljud[k.id] : ladda(k.id, k.url); if (!a) return;
    if (!nu || nu.nr !== k.nr) { nu = { id:k.id, nr:k.nr }; a.vill = false; try { a.currentTime = 0; } catch(e) {} }
    a.volume = k.styrka > 0 && k.styrka <= 1 ? k.styrka : 1;
    if (!k.gar) { a.vill = false; if (!a.paused) a.pause(); }
    else if (!a.vill || a.paused && !a.nekad) { a.vill = true; a.nekad = false; const p = a.play(); if (p) p.catch(e => { if (e.name === 'NotAllowedError') { a.nekad = true; stopp(k.id); } }); }
  }
  const spelar = () => !!(nu && ljud[nu.id] && !ljud[nu.id].paused);
  return { hamta, url, trasig, ladda, folj, spelar, tid:() => nu && ljud[nu.id] ? ljud[nu.id].currentTime : -1, narKlar:f => { klar = f; }, narNekad:f => { stopp = f; } };
})();
