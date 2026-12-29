package us.dannyhand.atmosphericsolitaire;

import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import com.getcapacitor.BridgeActivity;

/**
 * The app's only screen: Capacitor's, with the game in it, and two things of its own. (tools/android.py puts this in
 * the place of the one that Capacitor makes.)
 *
 * It paints what's behind the phone's bars in the theme's colour. On a phone whose WebView is older than Chromium 140,
 * Capacitor keeps the game clear of the bars, and the app's window shows there: a light strip, whatever the theme. The
 * game says its colour (js/native.js). Newer ones draw the game behind the bars, and this is never seen.
 *
 * And it keeps the text at the size that the game gives it: Android would make it as large as the phone's settings say,
 * which breaks the board and the buttons.
 */
public class MainActivity extends BridgeActivity {
    // the last colour, as Capacitor paints the window its own one again now and then
    private String colour = null;

    /** The screen is made: the page gets an object to name its colour with. */
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (bridge == null || bridge.getWebView() == null) return;
        bridge.getWebView().addJavascriptInterface(new Object() {
            /** The page's colour, as "#rrggbb". (It calls this on another thread, and only the screen's own may paint.) */
            @JavascriptInterface
            public void setBackground(final String named) {
                runOnUiThread(() -> paint(named));
            }
        }, "AtmosphericWindow");
    }

    /** Paint the window, and what's right behind the page, in this colour. Null: none was named yet. */
    private void paint(String named) {
        if (named == null) return;
        int c;
        try {
            c = Color.parseColor(named);
        } catch (IllegalArgumentException e) {
            return; // (not a colour)
        }
        colour = named;
        getWindow().setBackgroundDrawable(new ColorDrawable(c));
        getWindow().getDecorView().setBackgroundColor(c);
        if (bridge != null && bridge.getWebView() != null && bridge.getWebView().getParent() instanceof View) {
            ((View) bridge.getWebView().getParent()).setBackgroundColor(c);
        }
    }

    /** The phone was turned, or one of its settings changed: Capacitor has painted the window, so paint it again. */
    @Override
    public void onConfigurationChanged(Configuration now) {
        super.onConfigurationChanged(now);
        paint(colour);
        getWindow().getDecorView().post(() -> paint(colour)); // (and once more when Capacitor is done)
    }

    /** Back in the app: the text keeps its size. (The phone's setting may have changed meanwhile.) */
    @Override
    public void onResume() {
        super.onResume();
        if (bridge != null && bridge.getWebView() != null) bridge.getWebView().getSettings().setTextZoom(100);
    }
}
