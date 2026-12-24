import se.markus.fragekampen.tv.TvServer;

/** Kör tv-appens riktiga server på datorn och skriver ut varje läge som en rad. */
public final class Provserver {
    public static void main(String[] a) throws Exception {
        java.io.PrintStream ut = new java.io.PrintStream(System.out, true, "UTF-8");
        TvServer s = new TvServer("K7PD", "https://mwennberg8.github.io", json -> { synchronized (ut) { ut.println("LAGE " + json); } });
        ut.println("PORT " + s.starta(TvServer.PORT));
        Thread.sleep(Long.MAX_VALUE);
    }
}
