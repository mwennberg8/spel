/* Bildfrågorna: en suddig bild som blir skarpare medan klockan går. Delas av spelet
   (index.html) och tv-vyn (tv/index.html). Fotona och fotograferna står i bild/bilder.js.
   Bildserien visar fem bilder efter varandra, se serie() och bild/serier.js. */
const Bild = (() => {
  const SKARP = 5;      /* så många sekunder innan tiden är slut är bilden helt skarp */
  const cache = {};
  let klar = () => {};
  function hamta(url){
    if (!cache[url]) { const b = cache[url] = new Image(); b.onload = () => klar(url); b.onerror = () => { b.trasig = true; klar(url); }; b.src = url; }
    return cache[url];
  }
  /* Adressen till en bild. Pokémonbilderna (pk-<nummer>.webp) ligger inte hos oss utan hämtas från PokeAPI, se bild/pokemon.js. */
  const adr = (fil, mapp) => { const m = /^pk-(\d+)\.webp$/.exec(fil || ''); return m ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${m[1]}.png` : mapp + fil; };
  const trasig = url => !!(cache[url] && cache[url].trasig);
  /* Försök igen nästa gång, till exempel när nätet är tillbaka. */
  function glom(url){ if (trasig(url)) delete cache[url]; }
  /* 1 när klockan startar, 0 när bilden är skarp. */
  const kvar = (left, dur) => Math.max(0, Math.min(1, (left - SKARP) / (dur - SKARP)));
  /* Dubbla poängen från början, ned till rutans värde när bilden är skarp. */
  const poang = (varde, left, dur) => Math.round(varde * (1 + kvar(left, dur)) / 10) * 10;
  /* Suddar i en liten kopia, så att även en långsam tv hinner med. */
  function rita(canvas, url, k){
    const b = hamta(url); if (!b.naturalWidth) return false;
    const bw = b.naturalWidth, bh = b.naturalHeight, sudd = 46 * Math.pow(k, 1.5), skala = sudd < .6 ? 1 : Math.min(1, 480 / Math.max(bw, bh));
    const w = Math.round(bw * skala), h = Math.round(bh * skala), c = canvas.getContext('2d');
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (url.endsWith('.png')) { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); }      /* genomskinlig bakgrund */
    if (sudd < .6) { c.drawImage(b, 0, 0, w, h); return true; }
    c.imageSmoothingQuality = 'high';
    /* Underst en mycket grov kopia, så att kanterna inte blir genomskinliga av suddet. */
    const s = document.createElement('canvas'), steg = 'filter' in c ? 40 : Math.max(3, sudd * 1.3);
    s.width = Math.max(4, Math.round(w / steg)); s.height = Math.max(3, Math.round(h / steg));
    const sc = s.getContext('2d'); sc.imageSmoothingQuality = 'high'; if (url.endsWith('.png')) { sc.fillStyle = '#fff'; sc.fillRect(0, 0, s.width, s.height); } sc.drawImage(b, 0, 0, s.width, s.height);
    c.drawImage(s, 0, 0, w, h);
    if ('filter' in c) { c.filter = `blur(${sudd.toFixed(1)}px)`; c.drawImage(b, 0, 0, w, h); c.filter = 'none'; }
    return true;
  }
  /* Bildserien (2.48.0, Markus 2027-01-02): fem bilder, en ny var åttonde sekund, den svåraste först. Poängen sjunker för
     varje bild. Steget räknas från slutet, så knapplåset med barn förlänger bara den första bilden. */
  const SERIESEK = 8, SERIEPROCENT = [200, 160, 120, 80, 40];
  const serieSteg = left => Math.max(0, Math.min(4, 5 - Math.ceil(left / SERIESEK)));
  const serieVarde = (varde, steg) => Math.round(varde * SERIEPROCENT[steg] / 1000) * 10;
  const seriePoang = (varde, left) => serieVarde(varde, serieSteg(left));
  /* Den aktuella bilden stor och alla fem i en rad under: de som har visats, och poängen för dem som är kvar.
     Anropas ofta men ritar bara när något har ändrats. */
  function serie(canvas, urls, steg, varde, framme){
    const b = urls.map(hamta), W = 720, H = 540, M = 12, w = (W - 4 * M) / 5, h = Math.round(w * .75), y = H + M;
    const nyckel = [urls.join(), steg, varde, !!framme, b.map(x => x.naturalWidth ? 1 : 0).join('')].join('|');
    if (canvas.serienyckel === nyckel && canvas.width === W) return;
    canvas.width = W; canvas.height = y + h; canvas.serienyckel = nyckel;
    const c = canvas.getContext('2d'); c.imageSmoothingQuality = 'high'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const fyll = (img, x, y, w, h) => { const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = w / s, ih = h / s; c.drawImage(img, (img.naturalWidth - iw) / 2, (img.naturalHeight - ih) / 2, iw, ih, x, y, w, h); };
    c.fillStyle = '#16362f'; c.fillRect(0, 0, W, H); if (b[steg].naturalWidth) fyll(b[steg], 0, 0, W, H);
    b.forEach((img, i) => {
      const x = i * (w + M); c.fillStyle = '#16362f'; c.fillRect(x, y, w, h);
      if (i <= steg || framme) { if (img.naturalWidth) fyll(img, x, y, w, h); }
      else { c.fillStyle = '#f3eddf'; c.font = `800 ${String(serieVarde(varde, i)).length > 3 ? 42 : 50}px Figtree, system-ui, sans-serif`; c.fillText(serieVarde(varde, i), x + w / 2, y + h / 2 + 2); }
      if (i === steg && !framme) { c.strokeStyle = '#d9a845'; c.lineWidth = 8; c.strokeRect(x + 4, y + 4, w - 8, h - 8); }
    });
  }
  return { serie, serieSteg, seriePoang, SERIESEK, adr, hamta, trasig, glom, kvar, poang, rita, narKlar:f => { klar = f; } };
})();
