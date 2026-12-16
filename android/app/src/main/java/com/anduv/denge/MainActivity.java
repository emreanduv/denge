package com.anduv.denge;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    // Ekran uyanık kalsın: oyun/uygulama açıkken dokunulmasa da kararmasın (sürüş sırasında)
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
    // SES KORUYUCU (Mr. Anduv! standardı, 22 Kas 2026): uygulamaya dönünce web sesini uyandır
    @Override
    public void onResume() {
        super.onResume();
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                final android.webkit.WebView w = getBridge().getWebView();
                // Dışarıda müzik (Spotify, YouTube) çalıyor mu? Oyun kendi müziğini susturur, efekt ve konuşma karışarak sürer (G140)
                final android.media.AudioManager am = (android.media.AudioManager) getSystemService(android.content.Context.AUDIO_SERVICE);
                final String dis = (am != null && am.isMusicActive()) ? "true" : "false";
                w.postDelayed(() -> w.evaluateJavascript("window.sesKurtarDisSes&&window.sesKurtarDisSes(" + dis + ")", null), 300);
                w.onResume();
                w.resumeTimers();
                w.postDelayed(() -> w.evaluateJavascript("window.sesKurtar&&window.sesKurtar()", null), 250);
                w.postDelayed(() -> w.evaluateJavascript("window.sesKurtar&&window.sesKurtar()", null), 1000);
            }
        } catch (Exception e) { }
    }
}
