/* Frågekampens ljudeffekter. Delas av spelet på telefonen (index.html) och tv-vyn
   (tv/index.html). Allt räknas fram här, så det finns inga ljudfiler att ladda.
   Använd: Ljud.spela('ratt'). Okända namn gör ingenting. */
const Ljud = (() => {
  let ctx = null;
  /* En ton: frekvens (eller [från, till]), start, längd, volym, vågform. */
  function ton(c, m, f, t, langd, vol, form, attack){
    const o = c.createOscillator(), g = c.createGain(), [a, b] = [].concat(f);
    o.type = form || 'sine'; o.frequency.setValueAtTime(a, t); if (b) o.frequency.exponentialRampToValueAtTime(b, t + langd);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (attack || .008)); g.gain.exponentialRampToValueAtTime(.0001, t + langd);
    o.connect(g); g.connect(m); o.start(t); o.stop(t + langd + .02);
  }
  /* Klang: grundton och två övertoner som dör ut fortare. */
  function klang(c, m, f, t, langd, vol){
    ton(c, m, f, t, langd, vol, 'triangle'); ton(c, m, f * 2, t, langd * .6, vol * .35); ton(c, m, f * 3, t, langd * .3, vol * .15);
  }
  /* Brus genom ett filter som sveper: svisch och virvel. */
  function brus(c, m, t, langd, vol, fran, till){
    const n = Math.ceil(c.sampleRate * langd), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), fi = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; fi.type = 'bandpass'; fi.Q.value = 1.2; fi.frequency.setValueAtTime(fran, t); fi.frequency.exponentialRampToValueAtTime(till, t + langd);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + langd * .4); g.gain.exponentialRampToValueAtTime(.0001, t + langd);
    s.connect(fi); fi.connect(g); g.connect(m); s.start(t);
  }
  /* Mjukt surr till fel svar: två lätt ostämda sågtänder genom ett lågpassfilter. */
  function surr(c, m, f, t, langd, vol){
    const fi = c.createBiquadFilter(); fi.type = 'lowpass'; fi.frequency.value = 900; fi.connect(m);
    ton(c, fi, f, t, langd, vol, 'sawtooth', .02); ton(c, fi, f * 1.012, t, langd, vol, 'sawtooth', .02);
  }
  const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5;
  const LJUD = {
    fraga(c, m, t){ brus(c, m, t, .28, .3, 500, 2600); klang(c, m, 440, t + .16, .3, .22); klang(c, m, 659.25, t + .26, .45, .22); },
    ratt(c, m, t){ [C5, E5, G5].forEach((f, i) => klang(c, m, f, t + i * .09, .4, .26)); klang(c, m, C6, t + .27, .95, .32); klang(c, m, E6, t + .27, .8, .14); },
    fel(c, m, t){ surr(c, m, 196, t, .26, .2); surr(c, m, 138.6, t + .28, .6, .24); },
    dubbel(c, m, t){ [392, C5, E5, G5, C6].forEach((f, i) => klang(c, m, f, t + i * .07, .35, .22)); [C6, E6, 1568].forEach(f => klang(c, m, f, t + .42, 1.1, .15)); brus(c, m, t, .5, .18, 800, 6000); },
    stold(c, m, t){ [220, 261.63, 311.13, 369.99].forEach((f, i) => ton(c, m, f, t + i * .13, .2, .26, 'square')); ton(c, m, [370, 740], t + .54, .4, .2, 'triangle'); },
    over(c, m, t){ [C5, 622.25, 739.99, 880].forEach((f, i) => { klang(c, m, f, t + i * .11, .3, .2); klang(c, m, f * 2, t + i * .11 + .05, .2, .08); }); klang(c, m, 1244.5, t + .5, .9, .22); brus(c, m, t + .3, .7, .14, 3000, 9000); },
    ledning(c, m, t){ [[G5, 0, .13], [G5, .14, .13], [C6, .28, .3], [G5, .5, .16], [C6, .66, .9]].forEach(([f, d, l]) => { klang(c, m, f, t + d, l, .26); klang(c, m, f / 2, t + d, l, .14); }); brus(c, m, t + .6, .7, .12, 2500, 8000); },
    omgang(c, m, t){ brus(c, m, t, .5, .16, 400, 5000); [[392, .1, .2], [C5, .28, .2], [G5, .46, .9]].forEach(([f, d, l]) => { klang(c, m, f, t + d, l, .28); klang(c, m, f / 2, t + d, l, .14); }); klang(c, m, E6, t + .46, .8, .1); },
    knapp(c, m, t){ ton(c, m, 659.25, t, .12, .3, 'square'); ton(c, m, 987.77, t + .1, .35, .3, 'square'); klang(c, m, 1975.5, t + .1, .5, .16); },
    oppet(c, m, t){ klang(c, m, G5, t, .22, .3); klang(c, m, C6, t + .11, .5, .34); },
    nybild(c, m, t){ klang(c, m, 587.33, t, .18, .24); klang(c, m, 440, t + .1, .3, .24); },
    tick(c, m, t){ ton(c, m, 1150, t, .09, .5, 'triangle', .002); },
    tidslut(c, m, t){ surr(c, m, 233, t, .8, .3); ton(c, m, 116.5, t, .8, .2, 'triangle'); },
    vinst(c, m, t){ [[G5, 0, .16], [G5, .17, .16], [G5, .34, .16], [C6, .51, .5], [880, .85, .3], [C6, 1.12, 1.4]].forEach(([f, d, l]) => { klang(c, m, f, t + d, l, .28); klang(c, m, f * .75, t + d, l, .14); }); brus(c, m, t + 1.1, 1, .14, 2500, 8000); }
  };
  /* Skilt från spela() så att testerna kan räkna fram ljudet utan högtalare. */
  function lagg(c, namn, t){
    const m = c.createGain(), k = c.createDynamicsCompressor(); m.gain.value = 1.3; m.connect(k); k.connect(c.destination);
    LJUD[namn](c, m, t); return m;
  }
  function spela(namn){
    if (!Object.prototype.hasOwnProperty.call(LJUD, namn)) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const nu = Date.now(), kor = () => {
        if (ctx.state !== 'running' || Date.now() - nu > 500) return;      /* hellre tyst än för sent */
        const m = lagg(ctx, namn, ctx.currentTime + .02);
        setTimeout(() => m.disconnect(), 4000);
      };
      if (ctx.state === 'running') kor(); else ctx.resume().then(kor, () => {});
    } catch(e) {}
  }
  return { spela, lagg, namn:Object.keys(LJUD) };
})();
