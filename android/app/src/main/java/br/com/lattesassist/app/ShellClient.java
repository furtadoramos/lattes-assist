package br.com.lattesassist.app;

import android.content.Intent;
import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

final class ShellClient extends WebViewClient {
    static final String HOST = "appassets.androidplatform.net";
    static final String ORIGIN = "https://" + HOST;
    static final String START = ORIGIN + "/web/index.html";
    private static final Pattern VALID_PATH = Pattern.compile(
            "/web/(?:[A-Za-z0-9_@+~-][A-Za-z0-9_@+~.\\-]*/)*[A-Za-z0-9_@+~-][A-Za-z0-9_@+~.\\-]*");
    private static final String CSP =
            "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; "
            + "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; "
            + "style-src 'self' 'unsafe-inline'; font-src 'self' data: blob:; "
            + "img-src 'self' data: blob:; manifest-src 'self'; connect-src 'self' blob: data: "
            + "https://pxdrxyrbjfdrdjzjttif.supabase.co https://api.crossref.org "
            + "https://api.datacite.org https://api.openalex.org https://pub.orcid.org";
    private final MainActivity activity;
    private final AssetManager assets;
    private final Exports exports;

    ShellClient(MainActivity activity, Exports exports) {
        this.activity = activity;
        this.assets = activity.getAssets();
        this.exports = exports;
    }

    static boolean isApp(String address) {
        if (address == null) return false;
        Uri u = Uri.parse(address);
        return "https".equals(u.getScheme()) && HOST.equals(u.getEncodedAuthority())
                && "/web/index.html".equals(u.getEncodedPath()) && u.getEncodedQuery() == null;
    }

    private static WebResourceResponse denied() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                null, new ByteArrayInputStream(new byte[0]));
    }

    private static String contentType(String path) {
        String ext = path.substring(path.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        switch (ext) {
            case "html": return "text/html";
            case "js": case "mjs": return "application/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "svg": return "image/svg+xml";
            case "ico": return "image/x-icon";
            case "ttf": return "font/ttf";
            case "otf": return "font/otf";
            case "woff": return "font/woff";
            case "woff2": return "font/woff2";
            case "wasm": return "application/wasm";
            case "gz": return "application/gzip";
            case "icc": case "bcmap": case "traineddata": case "data": case "bin": case "pfb":
                return "application/octet-stream";
            case "txt": return "text/plain";
            default: return null;
        }
    }

    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
        Uri u = req.getUrl();
        if (!"https".equals(u.getScheme())) return denied();
        if (!HOST.equals(u.getEncodedAuthority())) {
            return req.isForMainFrame() || HOST.equalsIgnoreCase(u.getHost()) ? denied() : null;
        }
        String path = u.getEncodedPath();
        if (!"GET".equals(req.getMethod()) || path == null || !VALID_PATH.matcher(path).matches()
                || path.equals("/web/sw.js") || (req.isForMainFrame() && !isApp(u.toString()))) {
            return denied();
        }
        String type = contentType(path);
        if (type == null) return denied();
        try {
            InputStream data = assets.open(path.substring(1), AssetManager.ACCESS_STREAMING);
            Map<String, String> headers = new HashMap<>();
            headers.put("X-Content-Type-Options", "nosniff");
            headers.put("Cache-Control", "no-store");
            headers.put("Referrer-Policy", "no-referrer");
            headers.put("Content-Security-Policy", CSP);
            boolean utf8 = type.startsWith("text/") || type.endsWith("javascript")
                    || type.endsWith("json") || type.endsWith("+xml");
            return new WebResourceResponse(type, utf8 ? "UTF-8" : null, 200, "OK", headers, data);
        } catch (IOException missing) {
            return denied();
        }
    }

    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
        if (!req.isForMainFrame()) return true;
        Uri u = req.getUrl();
        if (isApp(u.toString())) return false;
        if (!req.hasGesture() || !"https".equals(u.getScheme()) || u.getHost() == null
                || u.getUserInfo() != null || HOST.equalsIgnoreCase(u.getHost())) return true;
        try {
            activity.startActivity(new Intent(Intent.ACTION_VIEW, u)
                    .addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (RuntimeException unavailable) {
            activity.notice("Não há navegador disponível para este link.");
        }
        return true;
    }

    @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
        exports.detach();
    }

    @Override public void onPageFinished(WebView view, String url) {
        if (isApp(url) && isApp(view.getUrl())) exports.attach(view);
    }

    @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
        activity.rendererLost();
        return true;
    }
}
