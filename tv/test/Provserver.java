import se.markus.fragekampen.tv.TvServer;

/** Kör tv-appens riktiga server på datorn och skriver ut varje läge som en rad. */
public final class Provserver {
    public static void main(String[] a) throws Exception {
        int port = a.length > 0 ? Integer.parseInt(a[0]) : TvServer.PORT;
        java.io.PrintStream ut = new java.io.PrintStream(System.out, true, "UTF-8");
        TvServer s = new TvServer("K7PD", "KN4P", "https://mwennberg8.github.io", json -> { synchronized (ut) { ut.println("LAGE " + json); } });
        ut.println("PORT " + s.starta(port));
        s.setKnappsida(new String(java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(a.length > 1 ? a[1] : "tv/knapp.html")), "UTF-8"));
        /* Varje rad in är ett tryck på fjärrkontrollen, "KNAPPAR nyckel json" från tv-vyn eller "KOPPLADE". */
        java.io.BufferedReader in = new java.io.BufferedReader(new java.io.InputStreamReader(System.in, "UTF-8"));
        for (String rad; (rad = in.readLine()) != null; ) {
            if (rad.equals("KOPPLADE")) { synchronized (ut) { ut.println("MED " + s.kopplade()); } }
            else if (rad.startsWith("KNAPPAR ")) { int i = rad.indexOf(' ', 8); s.setKnappar(rad.substring(8, i), rad.substring(i + 1)); }
            else s.nyttTryck(rad);
        }
    }
}
