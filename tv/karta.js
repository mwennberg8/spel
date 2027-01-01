/* Världskartan till kartfrågorna (2.36.0). Används av spelet, tv-vyn och spelarnas telefoner.
   Själva kartan ligger i karta-data.js och hämtas först när den behövs.
     Karta.kod(lat, lon)      platsen som ett heltal (1/16 grad), så att den går genom servrarna som ett tal
     Karta.pos(kod)           { lat, lon }
     Karta.km(a, b)           avståndet mellan två { lat, lon }
     Karta.valj({ start, klar })   en karta att flytta och zooma under en nål som sitter fast i mitten. Lägg .el på sidan.
                              .v är platsen under nålen just nu, .rord om kartan har flyttats
     Karta.tom(canvas, start)      bara kartan
     Karta.resultat(canvas, { plats, namn, nalar }, efter)   allas nålar och rätt plats */
const Karta = (() => {
  'use strict';
  const HAR = document.currentScript && document.currentScript.src || location.href;
  const HAV = '#a5cfdc', LAND = ['#f3e3b8', '#e6d3a2', '#dde2b3', '#f1d2ab', '#d6d9a4'], GRANS = '#8d7449';
  /* Nålarnas färger, en per spelare. */
  const FARG = ['#d32f2f', '#1c66c9', '#1f8a3b', '#8536bd', '#d96b00', '#007f91', '#bf2a86', '#5c4431'];
  const LAGE = { varlden:{ x:0, y:-18, w:360 }, sverige:{ x:17, y:-81.5, w:18, h:35 } };      /* mitten i kartans mått, och hur mycket som ska synas på bredden och höjden */
  const merc = lat => -Math.log(Math.tan(Math.PI / 4 + Math.max(-84, Math.min(84, lat)) * Math.PI / 360)) * 180 / Math.PI;
  const omerc = y => Math.atan(Math.exp(-y * Math.PI / 180)) * 360 / Math.PI - 90;
  const TOPP = merc(82), BOTTEN = merc(-57), MAXZ = 60;

  /* ----- Platser som tal ----- */
  const kod = (lat, lon) => Math.max(0, Math.min(2879, Math.floor((90 - lat) * 16))) * 5760 + (Math.floor((lon + 180) * 16) % 5760 + 5760) % 5760;
  const pos = v => ({ lat:90 - (Math.floor(v / 5760) + .5) / 16, lon:(v % 5760 + .5) / 16 - 180 });
  const giltig = v => Number.isInteger(v) && v >= 0 && v < 2880 * 5760;
  function km(a, b){
    const r = Math.PI / 180, s = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2;
    return 12742 * Math.asin(Math.min(1, Math.sqrt(s)));
  }
  /* Nålen är inte exaktare än så här, och en karta på en telefon är det inte heller. */
  /* Avstånden som text, ett för varje spelare. Under 100 km med en decimal, annars avrundat till tiotal. Skulle två olika
     avstånd se likadana ut visas de noggrannare, så att det syns vem som var närmast (2.46.0, Markus 2027-01-01). */
  function kmTexter(l){
    const visa = (d, s) => (Math.round(d * 10 ** s) / 10 ** s).toLocaleString('sv-SE', { minimumFractionDigits:Math.max(0, s), maximumFractionDigits:Math.max(0, s) }) + ' km';
    return l.map(d => { let s = d < 99.95 ? 1 : -1; while (s < 2 && l.some(x => Math.abs(x - d) > 1e-6 && visa(x, s) === visa(d, s))) s++; return visa(d, s); });
  }

  /* ----- Kartan ----- */
  let KARTA = null, laddar = null;
  function avkoda(s){
    const ut = []; let i = 0, x = 0, y = 0;
    const tal = () => { let r = 0, k = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << k; k += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
    while (i < s.length) { x += tal(); y += tal(); ut.push(x / 100, merc(y / 100)); }
    return ut;
  }
  function bit(ringar, farg){
    const b = [1e9, 1e9, -1e9, -1e9], stig = new Path2D();
    ringar.forEach(s => { const p = avkoda(s); for (let i = 0; i < p.length; i += 2) { const x = p[i], y = p[i + 1]; if (i) stig.lineTo(x, y); else stig.moveTo(x, y); if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; } stig.closePath(); });
    return { farg, b, stig };
  }
  const land = l => l.map(s => bit(s.slice(1).split(' '), LAND[+s[0]]));
  /* Den fina kartan avkodas först när någon zoomar. */
  function data(d){ KARTA = { grov:land(d.grov), sjo:null, fin:null, d }; }
  const fin = () => { if (!KARTA.fin) { KARTA.fin = land(KARTA.d.fin); KARTA.sjo = KARTA.d.sjo.map(s => bit([s], HAV)); } return KARTA.fin; };
  function ladda(){
    if (KARTA) return Promise.resolve();
    return laddar = laddar || new Promise((ok, fel) => { const s = document.createElement('script'); s.src = new URL('karta-data.js', HAR).href; s.onload = () => KARTA ? ok() : fel(new Error('kartan')); s.onerror = () => { s.remove(); fel(new Error('kartan')); }; document.head.append(s); }).catch(e => { laddar = null; throw e; });
  }
  /* Försöker igen tills kartan har kommit. */
  function narKlar(f, fel){ ladda().then(f, () => { if (fel) fel(); setTimeout(() => narKlar(f, fel), 3000); }); }
  function yta(c){
    const r = c.getBoundingClientRect(), w = c.clientWidth || r.width, h = c.clientHeight || r.height, d = Math.min(3, window.devicePixelRatio || 1);
    const W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    return { w, h, d };
  }
  /* v = { x, y, z }: mitten i kartans mått och hur många pixlar en grad är. */
  function ritaKarta(c, v){
    const { w, h, d } = yta(c), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = HAV; g.fillRect(0, 0, c.width, c.height);
    if (!KARTA || !w) return;
    const z = v.z * d, noga = v.z > 3, x0 = v.x - w / 2 / v.z, x1 = v.x + w / 2 / v.z, y0 = v.y - h / 2 / v.z, y1 = v.y + h / 2 / v.z;
    /* Går kartan runt jorden (v.runt) ritas den en gång till på andra sidan datumgränsen. */
    for (const k of v.runt ? [-360, 0, 360] : [0]) {
      if (x1 < k - 190 || x0 > k + 190) continue;
      const syns = l => l.filter(b => b.b[2] + k >= x0 && b.b[0] + k <= x1 && b.b[3] >= y0 && b.b[1] <= y1), delar = syns(noga ? fin() : KARTA.grov);
      g.setTransform(z, 0, 0, z, c.width / 2 - (v.x - k) * z, c.height / 2 - v.y * z); g.lineJoin = 'round'; g.strokeStyle = GRANS; g.lineWidth = (noga ? 1 : .6) / v.z;
      delar.forEach(b => { g.fillStyle = b.farg; g.fill(b.stig, 'evenodd'); g.stroke(b.stig); });
      if (noga) { g.fillStyle = HAV; g.lineWidth = .6 / v.z; g.strokeStyle = '#6fa3b3'; syns(KARTA.sjo).filter(b => (b.b[2] - b.b[0]) * v.z > 3).forEach(b => { g.fill(b.stig); g.stroke(b.stig); }); }
    }
    g.setTransform(d, 0, 0, d, 0, 0);
  }
  /* Kartan går inte att dra utanför världen. */
  function hall(v, w, h){
    const min = w / 360; v.z = Math.max(min, Math.min(MAXZ, v.z));
    const hx = w / 2 / v.z, hy = h / 2 / v.z;
    v.x = hx >= 180 ? 0 : Math.max(-180 + hx, Math.min(180 - hx, v.x)); v.y = hy * 2 >= BOTTEN - TOPP ? (TOPP + BOTTEN) / 2 : Math.max(TOPP + hy, Math.min(BOTTEN - hy, v.y));
    return v;
  }
  /* Under nålen i mitten ska varje plats kunna hamna, så där går kartan runt jorden åt sidorna. */
  function hallMitt(v, w){ v.z = Math.max(w / 360, Math.min(MAXZ, v.z)); v.x = ((v.x + 180) % 360 + 360) % 360 - 180; v.y = Math.max(TOPP, Math.min(BOTTEN, v.y)); return v; }
  const startVy = (namn, w, h) => { const l = LAGE[namn] || LAGE.varlden; return hall({ x:l.x, y:l.y, z:l.h ? Math.min(w / l.w, h / l.h) : w / l.w }, w, h); };
  /* En nål med spetsen på platsen. */
  function nal(g, x, y, r, farg, bokstav){
    g.save(); g.lineWidth = Math.max(1.5, r * .16); g.strokeStyle = '#fff'; g.fillStyle = farg; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = r * .5; g.shadowOffsetY = r * .15;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - r * .3, y - r * .9, x - r, y - r * 1.2, x - r, y - r * 2); g.arc(x, y - r * 2, r, Math.PI, 0); g.bezierCurveTo(x + r, y - r * 1.2, x + r * .3, y - r * .9, x, y); g.closePath(); g.fill(); g.shadowColor = 'transparent'; g.stroke();
    g.fillStyle = '#fff'; if (bokstav) { g.font = `800 ${r * 1.15}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(bokstav, x, y - r * 1.95); } else { g.beginPath(); g.arc(x, y - r * 2, r * .36, 0, 7); g.fill(); }
    g.restore();
  }

  /* ----- Att sätta ut sin nål: den sitter fast i mitten, och kartan flyttas och zoomas under den (Markus 2026-12-30) ----- */
  function valj({ start, farg = FARG[0], klar = () => {} }){
    const el = document.createElement('div'), c = document.createElement('canvas'), knappar = document.createElement('div'), info = document.createElement('p');
    el.className = 'kv'; el.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;border-radius:14px;background:' + HAV; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab';
    c.setAttribute('role', 'application'); c.setAttribute('aria-label', 'Världskarta. Dra kartan så att nålen i mitten hamnar rätt.');
    knappar.style.cssText = 'position:absolute;right:8px;bottom:8px;display:grid;gap:6px';
    info.style.cssText = 'position:absolute;left:8px;right:8px;top:8px;margin:0;pointer-events:none;text-align:center;font-weight:700;font-size:14px;color:#132e29;text-shadow:0 0 4px #fff,0 0 4px #fff';
    for (const [t, namn, f] of [['+', 'Zooma in', 2], ['−', 'Zooma ut', .5]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', namn); b.style.cssText = 'all:unset;box-sizing:border-box;width:46px;height:46px;border-radius:12px;background:#fffdf5;color:#132e29;font:800 26px/46px sans-serif;text-align:center;box-shadow:0 1px 5px rgba(0,0,0,.4);cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none'; b.onclick = () => zooma(f); knappar.append(b); }
    el.append(c, info, knappar);
    let v = null, bild = 0; const fingrar = new Map(); let ror = false, langt = 0, sist = null;
    const ut = { el, rord:false,
      get v(){ return v && KARTA ? kod(omerc(v.y), v.x) : null; },
      set v(k){ const p = pos(k); v = v || Object.assign(startVy(start, bredd() || 300, hojd() || 300), { runt:true }); v.x = p.lon; v.y = merc(p.lat); rorde(); },
      get drar(){ return fingrar.size > 0; }, stang(){ kor.disconnect(); }, slapp:() => {} };
    const bredd = () => c.clientWidth, hojd = () => c.clientHeight;
    const rita = ut.rita = () => { if (!bild) bild = requestAnimationFrame(() => { bild = 0; mala(); }); };
    function mala(){
      const w = bredd(), h = hojd(); if (!w || !h) return;
      v = hallMitt(v || Object.assign(startVy(start, w, h), { runt:true }), w); ritaKarta(c, v); if (!KARTA) { info.textContent = 'Hämtar kartan …'; return; }
      /* Nålen lyfts lite medan kartan dras, så att man ser punkten den pekar på. */
      const g = c.getContext('2d'); g.fillStyle = '#132e29'; g.beginPath(); g.arc(w / 2, h / 2, 3, 0, 7); g.fill(); nal(g, w / 2, h / 2 - (ror && fingrar.size ? 8 : 0), 14, farg);
      info.textContent = ut.rord ? '' : 'Dra kartan under nålen. Nyp för att zooma.';
    }
    function rorde(){ const forst = !ut.rord; ut.rord = true; rita(); if (forst) klar(); }
    /* Zoomen utgår alltid från nålen, även med två fingrar, så att den står kvar på sin plats. Ett finger flyttar kartan. */
    function zooma(f){ if (!v || !KARTA) return; v.z *= f; hallMitt(v, bredd()); rorde(); }
    const punkt = e => { const r = c.getBoundingClientRect(); return { x:(e.clientX - r.left) * bredd() / r.width, y:(e.clientY - r.top) * hojd() / r.height }; };
    const mitt = () => { const p = [...fingrar.values()]; return p.length < 2 ? { x:p[0].x, y:p[0].y, d:0 } : { x:(p[0].x + p[1].x) / 2, y:(p[0].y + p[1].y) / 2, d:Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) }; };
    c.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch(x) {} if (!fingrar.size) { ror = false; langt = 0; } else ror = true; fingrar.set(e.pointerId, punkt(e)); sist = mitt(); });
    c.addEventListener('pointermove', e => {
      if (!fingrar.has(e.pointerId) || !v || !KARTA) return; fingrar.set(e.pointerId, punkt(e)); const m = mitt(), dx = m.x - sist.x, dy = m.y - sist.y; langt += Math.hypot(dx, dy);
      if (!ror && langt < 9) { sist = m; return; }      /* ett finger står aldrig helt still */
      ror = true; if (m.d && sist.d) v.z *= m.d / sist.d; else { v.x -= dx / v.z; v.y -= dy / v.z; } hallMitt(v, bredd()); sist = m; rorde();
    });
    const slut = e => {
      if (!fingrar.delete(e.pointerId)) return; ror = false; langt = 0; rita();      /* fingret som är kvar efter en zoom flyttar inte nålen förrän det dras */
      if (fingrar.size) sist = mitt(); else ut.slapp();
    };
    c.addEventListener('pointerup', slut); c.addEventListener('pointercancel', slut);
    c.addEventListener('wheel', e => { e.preventDefault(); zooma(e.deltaY < 0 ? 1.3 : 1 / 1.3); }, { passive:false });
    const kor = new ResizeObserver(rita); kor.observe(el); narKlar(rita, () => { info.textContent = 'Kartan kunde inte hämtas. Försöker igen …'; });
    return ut;
  }

  /* ----- Kartan på tv:n ----- */
  function tom(c, start){ const m = () => { if (c.isConnected) { const w = c.clientWidth, h = c.clientHeight; ritaKarta(c, startVy(start, w, h)); } }; m(); if (!KARTA) narKlar(m); }
  let sistBild = null;      /* den ritade kartan sparas, så att nålarna kan ritas om utan att allt annat ritas */
  /* nalar: [{ n, v, i, km, vann }]. efter = hur många ms sedan svaret kom: först nålarna, sedan rätt plats. */
  function resultat(c, r, efter = 1e9){
    const m = () => {
      if (!c.isConnected) return; const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
      const ratt = { x:r.plats[1], y:merc(r.plats[0]) }, p = r.nalar.map(x => { const q = pos(x.v); let lon = q.lon; if (lon - ratt.x > 180) lon -= 360; else if (lon - ratt.x < -180) lon += 360; return { x:q.lon, y:merc(q.lat), bort:lon, d:x }; });
      const t = Math.max(13, Math.min(w, h * 1.6) / 34), kx = p.map(q => q.x).concat(ratt.x), ky = p.map(q => q.y).concat(ratt.y), x0 = Math.min(...kx), x1 = Math.max(...kx), y0 = Math.min(...ky), y1 = Math.max(...ky);
      const v = hall({ x:(x0 + x1) / 2, y:(y0 + y1) / 2 - t / 60, z:Math.min((w - t * 11) / Math.max(12, x1 - x0), (h - t * 7) / Math.max(7, y1 - y0)) }, w, h), g = c.getContext('2d');
      const nyckel = [v.x, v.y, v.z, w, h, !!KARTA].join(); ritaBas(c, v, nyckel);
      const X = x => w / 2 + (x - v.x) * v.z, Y = y => h / 2 + (y - v.y) * v.z, facit = efter >= 900, tagna = [];
      if (facit) { g.setLineDash([t * .5, t * .35]); g.lineWidth = Math.max(2, t * .14); p.forEach(q => { g.strokeStyle = FARG[q.d.i % 8]; const s = q.bort - q.x; for (const f of s ? [0, 1] : [0]) { g.beginPath(); g.moveTo(X(q.x + (f ? s : 0)), Y(q.y)); g.lineTo(X(ratt.x - (s && !f ? s : 0)), Y(ratt.y)); g.stroke(); } }); g.setLineDash([]); }
      p.slice().sort((a, b) => a.y - b.y).forEach(q => { nal(g, X(q.x), Y(q.y), t * .8, FARG[q.d.i % 8], [...q.d.n][0].toUpperCase()); tagna.push([X(q.x) - t * .8, Y(q.y) - t * 2.4, X(q.x) + t * .8, Y(q.y)]); });
      if (!facit) { setTimeout(() => { efter = 1e9; m(); }, 900 - efter); return; }
      const rx = X(ratt.x), ry = Y(ratt.y); g.lineWidth = t * .22; g.strokeStyle = '#fff'; g.fillStyle = '#132e29'; g.beginPath(); g.arc(rx, ry, t * .62, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f0c75e'; g.beginPath(); g.arc(rx, ry, t * .28, 0, 7); g.fill(); tagna.push([rx - t * .7, ry - t * .7, rx + t * .7, ry + t * .7]);
      /* Skyltarna läggs där det är plats. Får ett avstånd ingen plats står det ändå i listan bredvid. */
      const skylt = (text, x0, y0, x1, y1, bak, fram, st, tvinga) => {
        g.font = `800 ${st}px ${getComputedStyle(c).fontFamily || 'sans-serif'}`; const b = g.measureText(text).width + st * .9, hh = st * 1.5, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = t * .25;
        const val = [[x1 + l, my - hh / 2], [x0 - b - l, my - hh / 2], [mx - b / 2, y1 + l], [mx - b / 2, y0 - hh - l], [x1 + l, y1], [x0 - b - l, y1], [x1 + l, y0 - hh], [x0 - b - l, y0 - hh]].map(([x, y]) => [x, y, x + b, y + hh]);
        const inne = k => k[0] >= 4 && k[1] >= 4 && k[2] <= w - 4 && k[3] <= h - 4, fri = k => tagna.every(a => k[2] <= a[0] || k[0] >= a[2] || k[3] <= a[1] || k[1] >= a[3]);
        let k = val.find(k => inne(k) && fri(k)) || tvinga && val.find(inne); if (!k && tvinga) { k = val[2]; const dx = Math.max(4 - k[0], Math.min(0, w - 4 - k[2])); k = [k[0] + dx, k[1], k[2] + dx, k[3]]; } if (!k) return;
        tagna.push(k); g.fillStyle = bak; g.beginPath(); if (g.roundRect) g.roundRect(k[0], k[1], b, hh, st * .4); else g.rect(k[0], k[1], b, hh); g.fill(); g.fillStyle = fram; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, k[0] + st * .45, k[1] + hh * .53);
      };
      skylt(r.namn, rx - t * .7, ry - t * .7, rx + t * .7, ry + t * .7, '#132e29', '#f0c75e', t * 1.05, true);
      p.slice().sort((a, b) => a.d.km - b.d.km).forEach(q => { const x = X(q.x), y = Y(q.y); skylt(`${q.d.n.length > 12 ? q.d.n.slice(0, 11) + '…' : q.d.n} ${q.d.s || kmTexter([q.d.km])[0]}`, x - t * .8, y - t * 2.4, x + t * .8, y, FARG[q.d.i % 8], '#fff', t * .82); });
    };
    m(); if (!KARTA) narKlar(m);
  }
  function ritaBas(c, v, nyckel){
    if (sistBild && sistBild.nyckel === nyckel) { const { d } = yta(c), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sistBild.c, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); return; }
    ritaKarta(c, v); if (!KARTA) return; const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); sistBild = { nyckel, c:k };
  }
  return { kod, pos, giltig, km, kmTexter, data, ladda, valj, tom, resultat, FARG };
})();
