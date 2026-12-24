/* Räknar fram varje ljud och kontrollerar att det hörs, inte klipper och är lagom långt.
     node tv/test/ljud.js [mapp för wav-filer] */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), assert = require('assert');
(async () => {
  const las = f => fs.readFileSync(path.resolve(__dirname, f), 'utf8');
  assert.equal(las('../index.html').match(/const VERSION = '([^']+)'/)[1], las('../../index.html').match(/const APP_VERSION = '([^']+)'/)[1], 'tv-vyn och spelet ska ha samma version');
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  for (const namn of await p.evaluate(() => Ljud.namn)) {
    const r = await p.evaluate(async namn => {
      const c = new OfflineAudioContext(1, 44100 * 4, 44100); Ljud.lagg(c, namn, 0);
      const d = (await c.startRendering()).getChannelData(0); let topp = 0, slut = 0, start = -1;
      for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); topp = Math.max(topp, v); if (v > .01) { slut = i; if (start < 0) start = i; } }
      return { topp, start:start / 44100, slut:slut / 44100, pcm:Array.from(d.subarray(0, slut + 2000), v => Math.round(Math.max(-1, Math.min(1, v)) * 32767)) };
    }, namn);
    console.log(`  ${namn.padEnd(8)} topp ${r.topp.toFixed(2)}  börjar ${r.start.toFixed(3)} s  slutar ${r.slut.toFixed(2)} s`);
    assert.ok(r.topp > .1 && r.topp <= 1, namn + ' är för svagt eller klipper'); assert.ok(r.start < .12, namn + ' kommer för sent'); assert.ok(r.slut < 3, namn + ' är för långt');
    if (process.argv[2]) { const h = Buffer.alloc(44), n = r.pcm.length * 2; h.write('RIFF', 0); h.writeUInt32LE(36 + n, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(n, 40);
      fs.writeFileSync(path.join(process.argv[2], namn + '.wav'), Buffer.concat([h, Buffer.from(Int16Array.from(r.pcm).buffer)])); }
  }
  await b.close(); console.log('Alla ljud är hörbara och klipper inte');
})().catch(e => { console.error('MISSLYCKADES:', e.message); process.exit(1); });
