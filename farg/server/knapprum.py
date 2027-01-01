"""Rummen för Snabbast på knappen utan tv (Frågekampen).

Paddan som styr spelet lägger upp läget, spelarnas telefoner hämtar det och trycker.
Används av skrivut.py, som redan nås över https via Tailscale Funnel. Allt ligger i
minnet och försvinner när tjänsten startas om; då skapar paddan om samma rum.

  POST /knapp/rum      {rum, vard}           skapar rummet (kräver nyckeln, som utskrifterna)
  POST /knapp/lage     ?rum&vard             kroppen = läget som JSON
  GET  /knapp/fjarr    ?rum&vard&efter&med   svarar när någon tryckt eller kopplat sig, senast efter 20 s
  GET  /knapp/lyssna   ?rum&s&efter          svarar när läget ändrats, senast efter 20 s
  POST /knapp/tryck    ?rum&s&nyckel&t       t = när man tryckte, i serverns tid (ms)
                       ?rum&s&nyckel&v       v = en hel gissning i Närmast vinner, nyckel = frågans fran.
                                             Svaren från fjarr och lyssna har varde:1 när det går.
  GET  /knapp/tid                            serverns klocka, så att telefonerna kan ställa sin

Rättvisa: knapparna tänds samtidigt (oppnar) och trycket bär tiden då fingret nådde
skärmen. Efter det första trycket väntar servern en kort stund på de andra och
sorterar sedan efter tid, så ett långsamt nät gör ingen till förlorare.
"""
import json
import re
import threading
import time

MAX_RUM = 20
MAX_KROPP = 16 * 1024
MAX_VANTANDE = 120
LIVSLANGD = 6 * 3600
HALL = 20.0          # så länge ligger ett anrop öppet
OPPNA_MS = 300       # knapparna tänds så här långt efter att läget kom
SAMLA = 0.25         # så länge väntar servern på fler tryck efter det första
MAX_VARDE = 2 ** 25  # störst gissning som förs vidare
MAX_SENT_MS = 1500   # så gammalt får ett tryck som mest räknas som

RUM = re.compile(r'^[a-z0-9]{10}$')
VARD = re.compile(r'^[A-Za-z0-9]{20,40}$')

_las = threading.Lock()
_rum = {}
_vantande = [0]


def nu_ms():
    return int(time.time() * 1000)


class Rum:
    def __init__(self, vard):
        self.vard = vard
        self.cv = threading.Condition()
        self.n = nu_ms()          # stiger alltid, även när tjänsten startats om
        self.lage = None
        self.tryck = []           # [(nr, {...})] som väntar på paddan
        self.nr = nu_ms()
        self.samlar = []          # tryck som ännu inte sorterats
        self.klart = 0.0
        self.har_tryckt = set()
        self.med = {}             # spelare -> när telefonen senast hördes av
        self.vard_sist = time.time()
        self.sist = time.time()

    def kopplade(self):
        g = time.time() - HALL - 8
        return sorted(s for s, t in self.med.items() if t > g)

    def sortera(self):
        """Lämnar över samlade tryck i tidsordning. Anropas med låset taget."""
        if self.samlar and time.time() >= self.klart:
            for t, s, nyckel in sorted(self.samlar):
                self.nr += 1
                self.tryck.append((self.nr, {'act': 'knapp', 's': s, 'nyckel': nyckel}))
            self.samlar = []
            self.tryck = self.tryck[-40:]


def _hitta(q, vard=False):
    r = _rum.get((q.get('rum') or [''])[0])
    if not r or (vard and (q.get('vard') or [''])[0] != r.vard):
        return None
    r.sist = time.time()
    return r


def _tal(q, namn, annars=-1):
    try:
        return int(float((q.get(namn) or [annars])[0]))
    except (ValueError, OverflowError):
        return annars


def _skapa(kropp):
    try:
        j = json.loads(kropp)
        rum, vard = str(j['rum']), str(j['vard'])
    except (ValueError, KeyError, TypeError):
        return 400, {'fel': 'fel format'}
    if not RUM.match(rum) or not VARD.match(vard):
        return 400, {'fel': 'fel format'}
    with _las:
        g = time.time() - LIVSLANGD
        for k in [k for k, r in _rum.items() if r.sist < g]:
            del _rum[k]
        r = _rum.get(rum)
        if r:
            return (200, {'ok': True}) if r.vard == vard else (409, {'fel': 'rummet är upptaget'})
        while len(_rum) >= MAX_RUM:
            del _rum[min(_rum, key=lambda k: _rum[k].sist)]
        _rum[rum] = Rum(vard)
    return 200, {'ok': True}


def _nytt_lage(r, kropp):
    try:
        l = json.loads(kropp)
    except ValueError:
        l = None
    if not isinstance(l, dict):
        return 400, {'fel': 'fel format'}
    with r.cv:
        gammalt, nu = r.lage or {}, nu_ms()
        l['tid'] = nu
        if l.get('nyckel') != gammalt.get('nyckel') or not gammalt.get('oppen'):
            r.har_tryckt, r.samlar = set(), []
            l['oppnar'] = nu + OPPNA_MS
        else:
            l['oppnar'] = gammalt['oppnar']
        r.lage = l
        r.n += 1
        r.vard_sist = time.time()
        r.cv.notify_all()
    return 200, {'ok': True}


def _tryck(r, q):
    s, nyckel, nu = _tal(q, 's'), (q.get('nyckel') or [''])[0], nu_ms()
    with r.cv:
        l = r.lage or {}
        if 'v' in q:
            # En gissning. Spelet avgör om den gäller, och det är ingen tävling om vem som är först.
            v, f = _tal(q, 'v'), l.get('fraga')
            if not (isinstance(f, dict) and f.get('narm')) or nyckel != str(l.get('fran')) or not 0 <= s < len(l.get('spelare') or []) or not 0 <= v < MAX_VARDE:
                return 200, {'ok': False}
            r.nr += 1
            r.tryck = (r.tryck + [(r.nr, {'act': 'knapp', 's': s, 'nyckel': nyckel, 'v': v})])[-40:]
            r.cv.notify_all()
            return 200, {'ok': True}
        if not l.get('oppen') or nyckel != l.get('nyckel') or not 0 <= s < len(l.get('spelare') or []) or s in (l.get('sparr') or []):
            return 200, {'ok': False}
        if s not in r.har_tryckt:
            r.har_tryckt.add(s)
            t = max(min(_tal(q, 't', nu), nu), nu - MAX_SENT_MS, l['oppnar'])
            if not r.samlar:
                r.klart = time.time() + SAMLA
            r.samlar.append((t, s, nyckel))
            r.cv.notify_all()
    return 200, {'ok': True}


def _fjarr(r, q):
    efter, slut = _tal(q, 'efter'), time.time() + HALL
    med = (q.get('med') or [''])[0]      # de som paddan redan vet är med, t.ex. 0.2
    with r.cv:
        while True:
            r.vard_sist = time.time()
            r.sortera()
            nya = [t for n, t in r.tryck if n > efter] if efter >= 0 else []
            kvar = slut - time.time()
            if nya or efter < 0 or kvar <= 0 or '.'.join(map(str, r.kopplade())) != med:
                break
            r.cv.wait(max(0.01, min(kvar, 2.0, r.klart - time.time() if r.samlar else 2.0)))
        return 200, {'n': r.nr, 'tryck': nya, 'med': r.kopplade(), 'varde': 1}


def _lyssna(r, q):
    efter, s, slut = _tal(q, 'efter'), _tal(q, 's'), time.time() + HALL
    with r.cv:
        if 0 <= s < 8:
            ny = s not in r.kopplade()
            r.med[s] = time.time()
            if ny:
                r.cv.notify_all()
        while r.n == efter and time.time() < slut:
            r.cv.wait(slut - time.time())
        borta = time.time() - r.vard_sist > HALL + 10
        return 200, {'n': r.n, 'lage': None if borta else r.lage, 'tid': nu_ms(), 'varde': 1}


def _lamna(r, q):
    """Spelaren bytte namn: platsen räknas inte längre som kopplad."""
    with r.cv:
        r.med.pop(_tal(q, 's'), None)
        r.cv.notify_all()
    return 200, {'ok': True}


def anrop(metod, vag, q, kropp, behorig):
    """Svarar med (statuskod, svar)."""
    if (metod, vag) == ('GET', '/tid'):
        return 200, {'tid': nu_ms()}
    if (metod, vag) == ('POST', '/rum'):
        return _skapa(kropp) if behorig() else (401, {'fel': 'fel nyckel'})
    mal = {('POST', '/lage'): (_nytt_lage, True), ('GET', '/fjarr'): (_fjarr, True), ('GET', '/lyssna'): (_lyssna, False),
           ('POST', '/tryck'): (_tryck, False), ('POST', '/lamna'): (_lamna, False)}.get((metod, vag))
    if not mal:
        return 404, {'fel': 'finns inte'}
    r = _hitta(q, mal[1])
    if not r:
        return 404, {'fel': 'rummet finns inte'}
    if mal[0] is _nytt_lage:
        return _nytt_lage(r, kropp)
    if metod == 'POST':
        return mal[0](r, q)
    with _las:
        if _vantande[0] >= MAX_VANTANDE:
            return 503, {'fel': 'för många anrop'}
        _vantande[0] += 1
    try:
        return mal[0](r, q)
    finally:
        with _las:
            _vantande[0] -= 1
