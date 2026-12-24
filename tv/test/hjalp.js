/* Gemensamt för de snabba testerna: telefonvyn och tv-vyn i samma webbläsare, utan tv-appens
   server. Det telefonen skulle ha skickat går rakt till tv-vyn, och trycken på fjärrkontrollen tillbaka. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const ROT = path.resolve(__dirname, '../..'), UT = process.argv[2];
const vanta = ms => new Promise(r => setTimeout(r, ms));
async function tills(f, vad, ms = 6000){ const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) throw new Error('Väntade förgäves på: ' + vad); await vanta(40); } }
let ok = 0; const kolla = (v, t) => { assert.ok(v, t); ok++; console.log('  ok', t); };
async function starta({ koppla = true, fore } = {}){
  const typ = { '.html':'text/html', '.js':'text/javascript', '.webp':'image/webp', '.png':'image/png', '.webmanifest':'application/manifest+json' };
  const webb = http.createServer((q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROT, p); if (!f.startsWith(ROT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type':typ[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  });
  await new Promise(r => webb.listen(0, '127.0.0.1', r));
  const bas = `http://127.0.0.1:${webb.address().port}/`, b = await chromium.launch(), fel = [];
  const tv = await (await b.newContext({ viewport:{ width:960, height:540 }, deviceScaleFactor:2 })).newPage();
  const tf = await (await b.newContext({ viewport:{ width:360, height:780 }, deviceScaleFactor:2, isMobile:true, hasTouch:true, serviceWorkers:'block' })).newPage();
  tf.setDefaultTimeout(4000); tv.setDefaultTimeout(4000);
  tv.on('pageerror', e => fel.push('tv: ' + e.message)); tf.on('pageerror', e => fel.push('telefon: ' + e.message));
  const h = { b, tv, tf, bas, fel, lage:null };
  await tv.exposeFunction('tillTelefon', j => tf.evaluate(x => tvTryck(JSON.parse(x)), j).catch(e => fel.push(e.message)));
  await tv.addInitScript(() => { window.TvApp = { info:() => '{"ip":"192.168.1.9","port":8765,"kod":"K7PD"}', senaste:() => '', skicka:j => window.tillTelefon(j) }; });
  await tf.exposeFunction('tillTv', async j => { h.lage = JSON.parse(j); await tv.evaluate(x => window.visaLage(x), j); });
  if (fore) await fore(h);
  await tv.goto(bas + 'tv/index.html'); await tf.goto(bas + 'index.html');
  if (koppla) await tf.evaluate(() => { window.tvPost = async l => { await window.tillTv(JSON.stringify(l)); return { ok:true, status:200 }; }; window.tvLyssna = () => {}; TVK = { ip:'192.168.1.9', port:8765, kod:'K7PD', pa:true, sist:Date.now() }; TVS = 'ok'; render(); });
  h.tryck = s => tf.locator(s).first().click();
  h.knapp = async (...n) => { for (const x of n) { await tv.evaluate(y => window.knapp(y), x); await vanta(60); } };
  h.bild = async (sida, namn, ms = 700) => { if (UT) { await vanta(ms); await sida.screenshot({ path:path.join(UT, namn + '.png') }); } };
  h.vy = v => tills(() => h.lage && h.lage.vy === v && h.lage, 'vyn ' + v);
  h.tvText = () => tv.evaluate(() => document.getElementById('ruta').innerText);
  h.ryms = async namn => {
    const ute = await tv.evaluate(() => { document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().endTime !== Infinity) a.finish(); });      /* mät det färdiga, inte mitt i en rörelse */
      const R = document.getElementById('ruta'), r = R.getBoundingClientRect(), pad = parseFloat(getComputedStyle(R).paddingBottom), ut = [];
      R.querySelectorAll('*:not(.pn *):not(svg *)').forEach(e => { const b = e.getBoundingClientRect(); if (b.bottom > r.bottom - pad + 1.5 || b.right > r.right - pad + 3 || b.top < r.top) ut.push(String(e.className && e.className.baseVal || e.className)); });
      R.querySelectorAll('.kort,.kat,.mitt,.panel,.stallning,.bildrad').forEach(e => { e.classList.add('mats'); if (e.scrollHeight > e.clientHeight + 2) ut.push('spill:' + e.className); e.classList.remove('mats'); }); return ut; });
    kolla(!ute.length, namn + ' ryms på tv:n ' + ute.join(' | '));
    kolla(await tf.evaluate(() => document.documentElement.scrollWidth <= innerWidth), namn + ' ryms på 360 px');
  };
  h.klar = async () => { if (h.stopp) h.stopp(); await b.close(); webb.close(); assert.deepStrictEqual(fel, []); console.log(`\nAlla ${ok} kontroller gick igenom`); process.exit(0); };
  return h;
}
const kor = f => f().catch(e => { console.error('\nMISSLYCKADES:', e.message); process.exit(1); });
module.exports = { starta, kor, kolla, tills, vanta, assert };
