package se.markus.fragekampen.tv;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Liten webbserver på hemnätet. Telefonen skickar hela spelläget hit:
 * POST /lage?k=KOD med json i kroppen. Utan rätt kod svarar den 403.
 * Klassen använder bara vanlig Java, så att den kan testas utan tv.
 */
public final class TvServer {
    public interface Lyssnare { void nyttLage(String json); }

    public static final int PORT = 8765;
    private static final int MAX_KROPP = 64 * 1024;
    private static final int MAX_HUVUD = 16 * 1024;

    private final String kod;
    private final String origin;
    private final Lyssnare lyssnare;
    private ServerSocket socket;
    private ExecutorService arbetare;

    public TvServer(String kod, String origin, Lyssnare lyssnare) {
        this.kod = kod;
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
            arbetare = Executors.newFixedThreadPool(4);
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
            if (!metod.equals("POST") || !vag.startsWith("/lage?")) { skicka(klient, 404, ""); return; }
            if (!vag.equals("/lage?k=" + kod)) {
                /* Bromsa den som gissar koder. */
                Thread.sleep(400);
                skicka(klient, 403, "{\"fel\":\"kod\"}");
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

    private void skicka(Socket klient, int status, String json) throws IOException {
        byte[] kropp = json.getBytes(StandardCharsets.UTF_8);
        String text = status == 200 ? "OK" : status == 204 ? "No Content" : status == 403 ? "Forbidden" : "Error";
        String huvud = "HTTP/1.1 " + status + " " + text + "\r\n"
                + "Access-Control-Allow-Origin: " + origin + "\r\n"
                + "Access-Control-Allow-Methods: POST\r\n"
                + "Access-Control-Allow-Headers: Content-Type\r\n"
                + "Vary: Origin\r\n"
                + "Cache-Control: no-store\r\n"
                + (status == 204 ? "" : "Content-Type: application/json\r\nContent-Length: " + kropp.length + "\r\n")
                + "Connection: close\r\n\r\n";
        OutputStream ut = klient.getOutputStream();
        ut.write(huvud.getBytes(StandardCharsets.ISO_8859_1));
        ut.write(kropp);
        ut.flush();
    }
}
