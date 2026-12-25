/* Snabbast på knappen utan tv: det som spelet (index.html) och spelarnas telefoner
   (knapp.html) har gemensamt. Servern finns i farg/server/knapprum.py. */
const Nat = (() => {
  /* Bara den egna servern bakom Tailscale, eller den egna datorn för tester. */
  const tolka = v => {
    const m = String(v || '').trim().match(/^(?:https?:\/\/)?((?:[a-z0-9-]+\.)+ts\.net(?::\d{2,5})?|127\.0\.0\.1:\d{2,5})\/?$/i);
    return m ? (m[1].startsWith('127.') ? 'http://' : 'https://') + m[1].toLowerCase() : '';
  };
  async function hamta(url, o = {}, ms = 6000){
    const ctl = new AbortController(), tid = setTimeout(() => ctl.abort(), ms);
    if (o.avbryt) o.avbryt.addEventListener('abort', () => ctl.abort());
    try {
      const r = await fetch(url, { method:o.method || 'GET', body:o.body, headers:o.headers, cache:'no-store', signal:ctl.signal });
      if (!r.ok) { const e = new Error('Servern svarade ' + r.status); e.status = r.status; throw e; }
      return await r.json();
    } finally { clearTimeout(tid); }
  }
  /* Serverns klocka. Den snabbaste av några frågor ger minst fel. Då kan ett tryck bära
     tiden då fingret nådde skärmen, och ett långsamt nät kostar ingenting. */
  function Klocka(){
    let diff = 0, basta = Infinity, nar = 0;
    const k = {
      nu:() => Math.round(Date.now() + diff),
      klar:() => basta < Infinity,
      async stall(bas){
        if (Date.now() - nar < 60000 && basta < Infinity) return;
        let b = Infinity, d = 0;
        for (let i = 0; i < 5; i++) {
          const t0 = performance.now(), v0 = Date.now(), j = await hamta(bas + '/knapp/tid'), rtt = performance.now() - t0;
          if (rtt < b) { b = rtt; d = j.tid - (v0 + rtt / 2); }
        }
        diff = d; basta = b; nar = Date.now();
      }
    };
    return k;
  }
  return { tolka, hamta, Klocka };
})();
