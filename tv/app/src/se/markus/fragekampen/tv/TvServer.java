package se.markus.fragekampen.tv;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/**
 * Liten webbserver på hemnätet. Telefonen skickar hela spelläget hit:
 * POST /lage?k=KOD med json i kroppen. Utan rätt kod svarar den 403.
 * Trycken på tv:ns fjärrkontroll hämtar telefonen med GET /fjarr?k=KOD&efter=N,
 * som väntar tills någon trycker eller tills VANTA_MS har gått.
 *
 * Spelvarianten Snabbast på knappen: spelarnas telefoner öppnar GET /?k=KNAPPKOD och får
 * en sida med en knapp. Sidan hämtar läget med GET /knapp och trycker med POST /knapp.
 * Den koden ger bara knappen, inte spelet.
 * Klassen använder bara vanlig Java, så att den kan testas utan tv.
 */
public final class TvServer {
    public interface Lyssnare { void nyttLage(String json); }

    public static final int PORT = 8765;
    private static final int MAX_KROPP = 64 * 1024;
    private static final int MAX_HUVUD = 16 * 1024;

    private static final int VANTA_MS = 20000;
    private static final int MAX_TRYCK = 20;
    private static final int MAX_SPELARE = 8;
    /* Varje knapptelefon håller ett anrop öppet, så det behövs fler trådar än spelare. */
    private static final int TRADAR = 32;

    private final String kod;
    private final String knappkod;
    private final String origin;
    private final Lyssnare lyssnare;
    private ServerSocket socket;
    private ExecutorService arbetare;

    /* Trycken som väntar på telefonen. antal är numret på det senaste. */
    private final Object las = new Object();
    private final ArrayDeque<String> tryck = new ArrayDeque<>();
    private int antal;
    private int senasteFraga;

    /* Knapparna. knappNyckel är tom när ingen får trycka. */
    private final Object knapplas = new Object();
    private volatile String knappsida = "";
    private String knapplage = "null";
    private String knappNyckel = "";
    private int knappNr = 1;
    private final boolean[] harTryckt = new boolean[MAX_SPELARE];
    private final int[] lyssnar = new int[MAX_SPELARE];
    private final long[] sedd = new long[MAX_SPELARE];

    public TvServer(String kod, String knappkod, String origin, Lyssnare lyssnare) {
        this.kod = kod;
        this.knappkod = knappkod;
        this.origin = origin;
        this.lyssnare = lyssnare;
    }

    /** Startar servern och svarar med porten. Är den vanliga porten upptagen provas de närmaste. */
    public synchronized int starta(int onskadPort) throws IOException {
        IOException sist = null;
        for (int port = onskadPort; port < onskadPort + 5; port++) {
            ServerSocket s = new ServerSocket();
            try {
                s.setReuseAddress(true);
                s.bind(new InetSocketAddress(port), 16);
            } catch (IOException e) {
                sist = e;
                s.close();
                continue;
            }
            socket = s;
            ThreadPoolExecutor tradar = new ThreadPoolExecutor(TRADAR, TRADAR, 30, TimeUnit.SECONDS, new LinkedBlockingQueue<Runnable>());
            tradar.allowCoreThreadTimeOut(true);
            arbetare = tradar;
            final ServerSocket min = s;
            final ExecutorService pool = arbetare;
            Thread t = new Thread(new Runnable() {
                @Override public void run() { taEmot(min, pool); }
            }, "tv-server");
            t.setDaemon(true);
            t.start();
            return port;
        }
        throw sist;
    }

    /** Ett tryck på fjärrkontrollen, som json. Telefonen får det direkt om den lyssnar. */
    public void nyttTryck(String json) {
        synchronized (las) {
            antal++;
            tryck.addLast(json);
            if (tryck.size() > MAX_TRYCK) tryck.removeFirst();
            las.notifyAll();
        }
    }

    /** Trycken efter nummer {@code efter}. Ett okänt nummer ger bara det aktuella, så att gamla tryck aldrig spelas upp. */
    private String hamtaTryck(int efter) throws InterruptedException {
        synchronized (las) {
            int min = ++senasteFraga;
            las.notifyAll();      /* en äldre fråga från samma telefon släpps */
            long slut = System.nanoTime() + VANTA_MS * 1000000L;
            while (efter == antal && min == senasteFraga) {
                long kvar = (slut - System.nanoTime()) / 1000000L;
                if (kvar <= 0) break;
                las.wait(kvar);
            }
            StringBuilder b = new StringBuilder("{\"knapp\":true,\"n\":").append(antal).append(",\"tryck\":[");
            if (efter >= 0 && efter < antal) {
                int nr = antal - tryck.size();
                boolean forst = true;
                for (String t : tryck) {
                    if (++nr <= efter) continue;
                    if (!forst) b.append(',');
                    b.append(t);
                    forst = false;
                }
            }
            return b.append("]}").toString();
        }
    }

    /** Sidan med knappen. */
    public void setKnappsida(String html) { knappsida = html; }

    /** Nytt läge för knapparna. Så länge nyckeln är densamma räknas ett tryck per spelare. */
    public void setKnappar(String nyckel, String json) {
        synchronized (knapplas) {
            if (!nyckel.equals(knappNyckel)) java.util.Arrays.fill(harTryckt, false);
            knappNyckel = nyckel;
            knapplage = json;
            knappNr++;
            knapplas.notifyAll();
        }
    }

    /** Spelarna som har sin telefon kopplad, som json: [0,2]. */
    public String kopplade() {
        synchronized (knapplas) {
            StringBuilder b = new StringBuilder("[");
            for (int i = 0; i < MAX_SPELARE; i++) {
                if (lyssnar[i] == 0 && (sedd[i] == 0 || System.nanoTime() - sedd[i] > 4000000000L)) continue;
                if (b.length() > 1) b.append(',');
                b.append(i);
            }
            return b.append(']').toString();
        }
    }

    private String hamtaKnappar(int efter, int spelare) throws InterruptedException {
        boolean vald = spelare >= 0 && spelare < MAX_SPELARE;
        synchronized (knapplas) {
            if (vald) lyssnar[spelare]++;
            try {
                long slut = System.nanoTime() + (vald ? 10000 : 3000) * 1000000L;
                while (efter == knappNr) {
                    long kvar = (slut - System.nanoTime()) / 1000000L;
                    if (kvar <= 0) break;
                    knapplas.wait(kvar);
                }
                return "{\"n\":" + knappNr + ",\"lage\":" + knapplage + "}";
            } finally {
                if (vald) { lyssnar[spelare]--; sedd[spelare] = System.nanoTime(); }
            }
        }
    }

    /** Ett knapptryck. Den som kommer först hamnar först i kön till telefonen som styr spelet. */
    private boolean tryckKnapp(int spelare, String nyckel) {
        synchronized (knapplas) {
            if (spelare < 0 || spelare >= MAX_SPELARE || knappNyckel.isEmpty() || !nyckel.equals(knappNyckel) || harTryckt[spelare]) return false;
            harTryckt[spelare] = true;
            /* Nyckeln är kontrollerad mot vår egen, så inget från nätet hamnar i texten. */
            nyttTryck("{\"act\":\"knapp\",\"s\":" + spelare + ",\"nyckel\":\"" + knappNyckel + "\"}");
            return true;
        }
    }

    private static String fran(String vag, String namn) {
        int f = vag.indexOf('?');
        if (f < 0) return "";
        for (String d : vag.substring(f + 1).split("&")) if (d.startsWith(namn + "=")) return d.substring(namn.length() + 1);
        return "";
    }

    private static int tal(String t) {
        try { return Integer.parseInt(t); } catch (NumberFormatException e) { return -1; }
    }

    /** Sant om anropet hörde till knapparna. */
    private boolean svaraKnapp(Socket klient, String metod, String vag) throws IOException, InterruptedException {
        boolean sida = metod.equals("GET") && vag.startsWith("/?"), knapp = vag.startsWith("/knapp?");
        if (!sida && !knapp) return false;
        if (!fran(vag, "k").equals(knappkod)) {
            Thread.sleep(400);
            if (sida) skickaSida(klient, 403, "<!doctype html><html lang=\"sv\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\"><p style=\"font:20px sans-serif\">Koden stämmer inte. Skanna QR-koden på tv:n igen.");
            else skicka(klient, 403, "{\"fel\":\"kod\"}");
        } else if (sida) skickaSida(klient, 200, knappsida);
        else if (metod.equals("GET")) skicka(klient, 200, hamtaKnappar(tal(fran(vag, "efter")), tal(fran(vag, "s"))));
        else if (metod.equals("POST")) skicka(klient, 200, "{\"ok\":" + tryckKnapp(tal(fran(vag, "s")), fran(vag, "nyckel")) + "}");
        else skicka(klient, 404, "");
        return true;
    }

    public synchronized void stoppa() {
        if (socket != null) {
            try { socket.close(); } catch (IOException e) { /* redan stängd */ }
            socket = null;
        }
        if (arbetare != null) {
            arbetare.shutdownNow();
            arbetare = null;
        }
    }

    private void taEmot(ServerSocket s, ExecutorService pool) {
        while (!s.isClosed()) {
            try {
                final Socket klient = s.accept();
                pool.execute(new Runnable() {
                    @Override public void run() { svara(klient); }
                });
            } catch (IOException e) {
                /* stängd, eller en klient som försvann */
            } catch (java.util.concurrent.RejectedExecutionException e) {
                return;
            }
        }
    }

    private void svara(Socket klient) {
        try {
            klient.setSoTimeout(5000);
            InputStream in = klient.getInputStream();
            String huvud = lasHuvud(in);
            if (huvud == null) return;
            String[] rader = huvud.split("\r\n");
            String[] forsta = rader[0].split(" ");
            if (forsta.length < 2) { skicka(klient, 400, ""); return; }
            String metod = forsta[0], vag = forsta[1], fran = "";
            int langd = 0;
            for (int i = 1; i < rader.length; i++) {
                int k = rader[i].indexOf(':');
                if (k < 0) continue;
                String namn = rader[i].substring(0, k).trim(), varde = rader[i].substring(k + 1).trim();
                if (namn.equalsIgnoreCase("Content-Length")) {
                    try { langd = Integer.parseInt(varde); } catch (NumberFormatException e) { langd = -1; }
                } else if (namn.equalsIgnoreCase("Origin")) {
                    fran = varde;
                }
            }
            if (svaraKnapp(klient, metod, vag)) return;
            /* Bara spelets egen webbplats får prata med tv:n från en webbläsare. */
            if (!fran.equals(origin)) { skicka(klient, 403, ""); return; }
            if (metod.equals("OPTIONS")) { skicka(klient, 204, ""); return; }
            if (langd < 0 || langd > MAX_KROPP) { skicka(klient, 413, ""); return; }
            byte[] kropp = new byte[langd];
            int last = 0;
            while (last < langd) {
                int n = in.read(kropp, last, langd - last);
                if (n < 0) return;
                last += n;
            }
            boolean lage = metod.equals("POST") && vag.startsWith("/lage?");
            boolean fjarr = metod.equals("GET") && vag.startsWith("/fjarr?");
            if (!lage && !fjarr) { skicka(klient, 404, ""); return; }
            if (lage ? !vag.equals("/lage?k=" + kod) : !vag.startsWith("/fjarr?k=" + kod + "&efter=")) {
                /* Bromsa den som gissar koder. */
                Thread.sleep(400);
                skicka(klient, 403, "{\"fel\":\"kod\"}");
                return;
            }
            if (fjarr) {
                int efter;
                try { efter = Integer.parseInt(vag.substring(vag.lastIndexOf('=') + 1)); } catch (NumberFormatException e) { efter = -1; }
                skicka(klient, 200, hamtaTryck(efter));
                return;
            }
            lyssnare.nyttLage(new String(kropp, StandardCharsets.UTF_8));
            skicka(klient, 200, "{\"ok\":true}");
        } catch (IOException e) {
            /* telefonen försvann, den försöker igen */
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            try { klient.close(); } catch (IOException e) { /* redan stängd */ }
        }
    }

    private static String lasHuvud(InputStream in) throws IOException {
        ByteArrayOutputStream ut = new ByteArrayOutputStream();
        int slut = 0, b;
        while (slut < 4 && ut.size() < MAX_HUVUD && (b = in.read()) >= 0) {
            ut.write(b);
            slut = (b == (slut % 2 == 0 ? '\r' : '\n')) ? slut + 1 : (b == '\r' ? 1 : 0);
        }
        return slut == 4 ? new String(ut.toByteArray(), StandardCharsets.ISO_8859_1) : null;
    }

    private void skickaSida(Socket klient, int status, String html) throws IOException { skicka(klient, status, html, "text/html; charset=utf-8"); }

    private void skicka(Socket klient, int status, String json) throws IOException { skicka(klient, status, json, "application/json"); }

    private void skicka(Socket klient, int status, String json, String typ) throws IOException {
        byte[] kropp = json.getBytes(StandardCharsets.UTF_8);
        String text = status == 200 ? "OK" : status == 204 ? "No Content" : status == 403 ? "Forbidden" : "Error";
        String huvud = "HTTP/1.1 " + status + " " + text + "\r\n"
                + "Access-Control-Allow-Origin: " + origin + "\r\n"
                + "Access-Control-Allow-Methods: GET, POST\r\n"
                + "Access-Control-Allow-Headers: Content-Type\r\n"
                + "Vary: Origin\r\n"
                + "Cache-Control: no-store\r\n"
                + (status == 204 ? "" : "Content-Type: " + typ + "\r\nX-Content-Type-Options: nosniff\r\nContent-Length: " + kropp.length + "\r\n")
                + "Connection: close\r\n\r\n";
        OutputStream ut = klient.getOutputStream();
        ut.write(huvud.getBytes(StandardCharsets.ISO_8859_1));
        ut.write(kropp);
        ut.flush();
    }
}
