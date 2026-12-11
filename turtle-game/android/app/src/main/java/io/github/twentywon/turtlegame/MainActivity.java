package io.github.twentywon.turtlegame;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.ByteArrayInputStream;
import org.json.JSONObject;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

/**
 * The whole app is one full-screen web view showing the game page that is packed into the APK.
 *
 * The page is served from the app's own files under a private https address, so it gets an ordinary
 * web origin: its saved game (localStorage) stays with the app, and it can fetch its models and
 * pictures the way it does on the web. The few things the page asks other hosts for (the 3D library
 * and the display font) are handed over from the app's files as well, so nothing needs the network.
 *
 * Two things the page cannot do by itself are done here: listening to the player's voice (the page
 * calls YumiSpeech, and hears back through window.__yumiSpeech), and asking before the app closes.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final String THREE = "/npm/three@0.147.0/";
    private static final int NIGHT = 0xff1d2826;
    private static final int ASK_MIC = 7;

    private WebView web;
    private FrameLayout root;
    private final Handler main = new Handler(Looper.getMainLooper());
    private SpeechRecognizer ear;
    private boolean hearing;
    private String wantLang;
    private AlertDialog leaving;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        root = new FrameLayout(this);
        root.setBackgroundColor(NIGHT);
        web = new WebView(this);
        web.setBackgroundColor(NIGHT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);

        web.setWebViewClient(new Pages());
        web.addJavascriptInterface(new Speech(), "YumiSpeech");
        keyboardRoom();
        if (saved == null || web.restoreState(saved) == null) web.loadUrl(HOME);
    }

    /** Serves the packed files, and opens any other link in the phone's browser. */
    private final class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            String file = packed(request.getUrl());
            if (file == null) return null;
            Map<String, String> head = new HashMap<>();
            head.put("Access-Control-Allow-Origin", "*");
            head.put("Cache-Control", "no-cache");
            try {
                return new WebResourceResponse(mime(file), text(file) ? "utf-8" : null, 200, "OK", head,
                        getAssets().open(file));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", head,
                        new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri u = request.getUrl();
            if (HOST.equals(u.getHost())) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, u));
            } catch (Exception e) {
                // no app can open it: stay in the game
            }
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            // the system took the page's process (usually for memory): start the screen again instead of closing the app
            recreate();
            return true;
        }
    }

    /** The packed file a request stands for, or null when the request should go to the network. */
    private static String packed(Uri u) {
        String host = u.getHost(), path = u.getPath();
        if (host == null || path == null || path.contains("..")) return null;
        if (HOST.equals(host)) return "www" + (path.equals("/") ? "/index.html" : path);
        if ("cdn.jsdelivr.net".equals(host) && path.startsWith(THREE))
            return "www/vendor/three/" + path.substring(path.lastIndexOf('/') + 1);
        if ("fonts.googleapis.com".equals(host)) return "www/vendor/fonts/fonts.css";
        return null;
    }

    private static boolean text(String file) {
        String m = mime(file);
        return m.startsWith("text/") || m.equals("application/javascript") || m.equals("application/json");
    }

    private static String mime(String file) {
        String x = file.substring(file.lastIndexOf('.') + 1).toLowerCase();
        switch (x) {
            case "html": return "text/html";
            case "js": return "application/javascript";
            case "css": return "text/css";
            case "txt": return "text/plain";
            case "json": return "application/json";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "svg": return "image/svg+xml";
            case "woff2": return "font/woff2";
            case "wasm": return "application/wasm";
            default: return "application/octet-stream";
        }
    }

    /** Full screen hides the bars, and then the system no longer makes room for the keyboard: do it here. */
    private void keyboardRoom() {
        root.getViewTreeObserver().addOnGlobalLayoutListener(() -> {
            Rect seen = new Rect();
            root.getWindowVisibleDisplayFrame(seen);
            int[] at = new int[2];
            root.getLocationOnScreen(at);
            int covered = at[1] + root.getHeight() - seen.bottom;
            if (covered < root.getHeight() / 6) covered = 0;
            FrameLayout.LayoutParams p = (FrameLayout.LayoutParams) web.getLayoutParams();
            if (p.bottomMargin != covered) {
                p.bottomMargin = covered;
                web.setLayoutParams(p);
            }
        });
    }

    @SuppressWarnings("deprecation")
    private void fullScreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            android.view.WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(android.view.WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (has) fullScreen();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        fullScreen();
    }

    @Override
    protected void onPause() {
        if (hearing) {
            if (ear != null) ear.cancel();
            end("stopped");
        }
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    /** Back asks first, and only then ends the game (the page has saved by then: it saves whenever it is hidden). */
    @Override
    public void onBackPressed() {
        if (leaving != null && leaving.isShowing()) return;
        leaving = new AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Light_Dialog_Alert)
                .setTitle("거북이 키우기")
                .setMessage("거북이 키우기를 종료할까요?")
                .setPositiveButton("종료", (d, w) -> {
                    web.evaluateJavascript("try{document.dispatchEvent(new Event('yumi-exit'))}catch(e){}", v -> finishAndRemoveTask());
                })
                .setNegativeButton("계속하기", null)
                .setOnDismissListener(d -> fullScreen())
                .create();
        leaving.show();
    }

    /* --- listening to the player's voice for the page --- */

    /** What the page may call. These arrive on another thread, so each one hops to the main thread. */
    private final class Speech {
        @JavascriptInterface
        public boolean available() {
            return SpeechRecognizer.isRecognitionAvailable(MainActivity.this);
        }

        /** Starts listening for one short utterance; lang is a language tag such as "ko", or empty for the phone's own. */
        @JavascriptInterface
        public void start(String lang) {
            main.post(() -> listen(lang == null ? "" : lang));
        }

        @JavascriptInterface
        public void stop() {
            main.post(() -> {
                if (!hearing || ear == null) return;
                ear.stopListening();
                // what was said so far normally comes back as a result; if nothing does, close it ourselves
                main.postDelayed(endLate, 1500);
            });
        }
    }

    private final Runnable endLate = () -> {
        if (hearing) {
            if (ear != null) ear.cancel();
            end("stopped");
        }
    };

    private void listen(String lang) {
        if (hearing) return;
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            tell("end", "unavailable");
            return;
        }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            wantLang = lang;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, ASK_MIC);
            return;
        }
        try {
            if (ear == null) {
                ear = SpeechRecognizer.createSpeechRecognizer(this);
                ear.setRecognitionListener(new Heard());
            }
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
            if (!lang.isEmpty()) i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang.equals("ko") ? "ko-KR" : lang);
            hearing = true;
            main.removeCallbacks(endLate);
            ear.startListening(i);
        } catch (Exception e) {
            hearing = false;
            tell("end", "unavailable");
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        super.onRequestPermissionsResult(code, names, results);
        if (code != ASK_MIC) return;
        if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) listen(wantLang == null ? "" : wantLang);
        // "don't ask again" leaves nothing more to show: the page then offers typing instead
        else tell("end", shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO) ? "dismissed" : "not_granted");
    }

    private final class Heard implements RecognitionListener {
        @Override public void onReadyForSpeech(Bundle b) { tell("state", "listening"); }
        @Override public void onBeginningOfSpeech() { }
        @Override public void onRmsChanged(float v) { }
        @Override public void onBufferReceived(byte[] b) { }
        @Override public void onEndOfSpeech() { }
        @Override public void onEvent(int type, Bundle b) { }

        @Override
        public void onPartialResults(Bundle b) {
            String t = first(b);
            if (hearing && !t.isEmpty()) tell("partial", t);
        }

        @Override
        public void onResults(Bundle b) {
            if (!hearing) return;
            String t = first(b);
            if (!t.isEmpty()) tell("final", t);
            end("stopped");
        }

        @Override
        public void onError(int error) {
            if (!hearing) return;
            switch (error) {
                case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: end("not_granted"); break;
                case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: end("rate_limited"); break;
                case 12: case 13: end("unavailable"); break;   // the language is not supported, or not on the phone yet
                case SpeechRecognizer.ERROR_NO_MATCH:
                case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                case SpeechRecognizer.ERROR_CLIENT: end("stopped"); break;   // nothing was said, or we stopped it
                default: end("error");
            }
        }
    }

    private static String first(Bundle b) {
        ArrayList<String> l = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return l == null || l.isEmpty() || l.get(0) == null ? "" : l.get(0).trim();
    }

    private void end(String why) {
        hearing = false;
        main.removeCallbacks(endLate);
        tell("end", why);
    }

    /** Hands one event to the page. */
    private void tell(String kind, String value) {
        if (web == null) return;
        web.evaluateJavascript("window.__yumiSpeech&&window.__yumiSpeech(" + JSONObject.quote(kind) + ","
                + JSONObject.quote(value) + ")", null);
    }

    @Override
    protected void onDestroy() {
        main.removeCallbacksAndMessages(null);
        if (leaving != null) leaving.dismiss();
        if (ear != null) ear.destroy();
        root.removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
