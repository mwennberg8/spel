#!/usr/bin/env python3
"""Målarbokens utskriftstjänst på minidatorn i Gottskär.

Tar emot en färdig A4-sida som JPEG från appen (mwennberg8.github.io/spel/farg/)
och skickar den direkt till Epson ET-2750 med IPP. Bara standardbiblioteket,
ingen CUPS. Lyssnar bara på 127.0.0.1; Tailscale Funnel gör den nåbar över https.

  GET  /halsa            skrivarens läge och bläcknivåer
  POST /ut?kopior=1      kroppen = image/jpeg, skrivs ut i svartvitt

De anropen kräver nyckeln i filen NYCKEL (Authorization: Bearer <nyckel>).

  /knapp/...             Frågekampens knappar utan tv, se knapprum.py
"""
import hmac
import json
import os
import ssl
import struct
import sys
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # python3 -I letar inte i den egna mappen
import knapprum

VERSION = '1.1.0'
MAPP = os.path.dirname(os.path.abspath(__file__))
NYCKEL_FIL = os.path.join(MAPP, 'nyckel')
LOGG = os.path.join(MAPP, 'utskrifter.log')
PORT = int(os.environ.get('FARG_PORT', '8765'))
SKRIVARE = os.environ.get('FARG_SKRIVARE', '192.168.50.227')
IPP_URL = f'https://{SKRIVARE}:631/ipp/print'
IPP_URI = f'ipps://{SKRIVARE}:631/ipp/print'
URSPRUNG = {'https://mwennberg8.github.io'} | set(filter(None, [os.environ.get('FARG_URSPRUNG')]))  # det sista för tester
MAX_STORLEK = 10 * 1024 * 1024
MAX_PER_TIMME = 30

TLS = ssl.create_default_context()
TLS.check_hostname = False
TLS.verify_mode = ssl.CERT_NONE  # skrivarens certifikat är självsignerat (bara LAN)

_jobb_tider = []
_req_id = [int(time.time()) & 0xFFFF]


def nyckel():
    with open(NYCKEL_FIL, encoding='utf-8') as f:
        return f.read().strip()


def logga(text):
    try:
        with open(LOGG, 'a', encoding='utf-8') as f:
            f.write(time.strftime('%Y-%m-%d %H:%M:%S ') + text + '\n')
    except OSError:
        pass


# ---------------- IPP ----------------
def _attr(tagg, namn, varden):
    if not isinstance(varden, (list, tuple)):
        varden = [varden]
    ut = b''
    for i, v in enumerate(varden):
        if isinstance(v, int):
            v = struct.pack('>i', v)
        elif isinstance(v, str):
            v = v.encode('utf-8')
        n = namn.encode() if i == 0 else b''
        ut += struct.pack('>BH', tagg, len(n)) + n + struct.pack('>H', len(v)) + v
    return ut


def ipp_anrop(op, extra_op=b'', jobb=b'', data=b''):
    _req_id[0] = (_req_id[0] + 1) & 0x7FFFFFFF
    kropp = struct.pack('>BBHI', 2, 0, op, _req_id[0])
    kropp += b'\x01'
    kropp += _attr(0x47, 'attributes-charset', 'utf-8')
    kropp += _attr(0x48, 'attributes-natural-language', 'en')
    kropp += _attr(0x45, 'printer-uri', IPP_URI)
    kropp += _attr(0x42, 'requesting-user-name', 'malarboken')
    kropp += extra_op
    if jobb:
        kropp += b'\x02' + jobb
    kropp += b'\x03' + data
    req = urllib.request.Request(IPP_URL, data=kropp, method='POST',
                                 headers={'Content-Type': 'application/ipp'})
    with urllib.request.urlopen(req, context=TLS, timeout=60) as r:
        return tolka_ipp(r.read())


def tolka_ipp(b):
    status = struct.unpack('>H', b[2:4])[0]
    attr, i, senaste = {}, 8, None
    while i < len(b):
        tagg = b[i]; i += 1
        if tagg == 0x03:
            break
        if tagg <= 0x0F:
            continue
        nl = struct.unpack('>H', b[i:i + 2])[0]; i += 2
        namn = b[i:i + nl].decode('utf-8', 'replace'); i += nl
        vl = struct.unpack('>H', b[i:i + 2])[0]; i += 2
        v = b[i:i + vl]; i += vl
        if tagg in (0x21, 0x23) and vl == 4:
            v = struct.unpack('>i', v)[0]
        elif tagg in (0x41, 0x42, 0x44, 0x45, 0x47, 0x48, 0x49):
            v = v.decode('utf-8', 'replace')
        else:
            v = v.hex()
        if namn:
            senaste = namn
            attr[namn] = [v]
        elif senaste:
            attr[senaste].append(v)
    return status, attr


def skrivarlage():
    onskas = ['printer-state', 'printer-state-reasons', 'printer-state-message',
              'marker-names', 'marker-levels', 'marker-colors', 'printer-make-and-model']
    status, a = ipp_anrop(0x000B, _attr(0x44, 'requested-attributes', onskas))
    lage = {3: 'redo', 4: 'skriver', 5: 'stoppad'}.get((a.get('printer-state') or [0])[0], 'okänt')
    blck = [{'namn': n, 'niva': l, 'farg': c} for n, l, c in
            zip(a.get('marker-names', []), a.get('marker-levels', []), a.get('marker-colors', []))]
    return {'status': status, 'lage': lage,
            'orsaker': [x for x in a.get('printer-state-reasons', []) if x != 'none'],
            'modell': (a.get('printer-make-and-model') or [''])[0], 'black': blck}


def skriv_ut(jpeg, kopior, namn):
    op = _attr(0x42, 'job-name', namn[:60] or 'Målarboken') + _attr(0x49, 'document-format', 'image/jpeg')
    jobb = (_attr(0x21, 'copies', kopior)
            + _attr(0x44, 'media', 'iso_a4_210x297mm')
            + _attr(0x44, 'print-color-mode', 'monochrome')
            + _attr(0x23, 'print-quality', 4)
            + _attr(0x44, 'print-scaling', 'fit'))
    status, a = ipp_anrop(0x0002, op, jobb, jpeg)
    return status, (a.get('job-id') or [None])[0]


# ---------------- HTTP ----------------
class Hanterare(BaseHTTPRequestHandler):
    server_version = 'Malarboken/' + VERSION

    def log_message(self, *a):
        pass

    def _cors(self):
        o = self.headers.get('Origin', '')
        if o in URSPRUNG:
            self.send_header('Access-Control-Allow-Origin', o)
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Authorization, Content-Type')
            self.send_header('Access-Control-Max-Age', '600')

    def _svar(self, kod, obj):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(kod)
        self._cors()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(b)

    def _behorig(self):
        h = self.headers.get('Authorization', '')
        try:
            ratt = nyckel()
        except OSError:
            return False
        return h.startswith('Bearer ') and hmac.compare_digest(h[7:].strip().encode(), ratt.encode())

    def _vag(self):
        p = urlparse(self.path)
        v = p.path.rstrip('/')
        if v.startswith('/skriv'):  # om Funnel monteras under /skriv
            v = v[6:]
        return v or '/', parse_qs(p.query)

    def _knapp(self, metod, v, q):
        try:
            langd = int(self.headers.get('Content-Length') or '0')
        except ValueError:
            langd = -1
        if not 0 <= langd <= knapprum.MAX_KROPP:
            return self._svar(413, {'fel': 'för stort'})
        try:
            self._svar(*knapprum.anrop(metod, v[6:], q, self.rfile.read(langd) if langd else b'', self._behorig))
        except (BrokenPipeError, ConnectionResetError):
            pass  # telefonen hann lägga på

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_GET(self):
        v, q = self._vag()
        if v.startswith('/knapp/'):
            return self._knapp('GET', v, q)
        if v != '/halsa':
            return self._svar(404, {'fel': 'finns inte'})
        if not self._behorig():
            return self._svar(401, {'fel': 'fel nyckel'})
        try:
            return self._svar(200, {'ok': True, 'version': VERSION, 'skrivare': skrivarlage()})
        except Exception as e:
            return self._svar(200, {'ok': False, 'version': VERSION, 'fel': 'Skrivaren svarar inte: ' + str(e)[:120]})

    def do_POST(self):
        v, q = self._vag()
        if v.startswith('/knapp/'):
            return self._knapp('POST', v, q)
        if v != '/ut':
            return self._svar(404, {'fel': 'finns inte'})
        if not self._behorig():
            return self._svar(401, {'fel': 'fel nyckel'})
        try:
            langd = int(self.headers.get('Content-Length', '0'))
        except ValueError:
            langd = 0
        if langd <= 0 or langd > MAX_STORLEK:
            return self._svar(413, {'fel': 'bilden är för stor eller tom'})
        data = self.rfile.read(langd)
        if not data.startswith(b'\xff\xd8\xff'):
            return self._svar(415, {'fel': 'bara JPEG tas emot'})
        nu = time.time()
        _jobb_tider[:] = [t for t in _jobb_tider if nu - t < 3600]
        if len(_jobb_tider) >= MAX_PER_TIMME:
            return self._svar(429, {'fel': 'för många utskrifter den senaste timmen'})
        try:
            kopior = max(1, min(5, int((q.get('kopior') or ['1'])[0])))
        except ValueError:
            kopior = 1
        namn = (q.get('namn') or ['Målarboken'])[0]
        try:
            status, jobb_id = skriv_ut(data, kopior, namn)
        except Exception as e:
            logga(f'FEL {len(data)} B: {e}')
            return self._svar(502, {'fel': 'Skrivaren svarar inte: ' + str(e)[:120]})
        _jobb_tider.append(nu)
        ok = status < 0x0100
        logga(f'{"OK" if ok else "IPP-FEL"} status=0x{status:04x} jobb={jobb_id} kopior={kopior} {len(data)} B "{namn[:60]}"')
        if not ok:
            return self._svar(502, {'fel': f'Skrivaren sa nej (IPP 0x{status:04x})'})
        return self._svar(200, {'ok': True, 'jobb': jobb_id, 'kopior': kopior})


def main():
    if not os.path.exists(NYCKEL_FIL):
        sys.exit('Saknar nyckelfilen ' + NYCKEL_FIL)
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), Hanterare)
    logga(f'start {VERSION} på 127.0.0.1:{PORT}, skrivare {SKRIVARE}')
    srv.serve_forever()


if __name__ == '__main__':
    main()
