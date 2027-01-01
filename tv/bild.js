/* Bildfrågorna: en suddig bild som blir skarpare medan klockan går. Delas av spelet
   (index.html) och tv-vyn (tv/index.html). Fotona och fotograferna står i bild/bilder.js. */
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
  return { adr, hamta, trasig, glom, kvar, poang, rita, narKlar:f => { klar = f; } };
})();
