package br.com.lattesassist.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final int SELECT_FILE = 101, CAPTURE_IMAGE = 102;
    private static final int GRANT_CAPTURE = Intent.FLAG_GRANT_READ_URI_PERMISSION
            | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
    private static final int MAX_INPUTS = 100;
    private FrameLayout root;
    private WebView web;
    private Exports exports;
    private ValueCallback<Uri[]> fileResult;
    private boolean multiple;
    private Uri camera;
    private final ArrayList<File> consumedPhotos = new ArrayList<>();

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        PhotoProvider.expire(this);
        root = new FrameLayout(this);
        root.setBackgroundColor(0xFF163C32);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((container, insets) -> {
                Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                container.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::navigateBack);
        }
        try {
            web = new WebView(this);
        } catch (RuntimeException missingWebView) {
            new AlertDialog.Builder(this).setTitle("Atualize o Android System WebView")
                    .setMessage("Atualize o componente WebView ou o Chrome e abra o Lattes Assist novamente.")
                    .setPositiveButton("Fechar", (dialog, which) -> finish())
                    .setOnCancelListener(dialog -> finish()).show();
            return;
        }
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        web.setBackgroundColor(0xFFF5F3EE);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSafeBrowsingEnabled(true);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        exports = new Exports(this);
        web.setWebViewClient(new ShellClient(this, exports));
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView source,
                    ValueCallback<Uri[]> result, FileChooserParams params) {
                if (fileResult != null || !ShellClient.isApp(source.getUrl())) {
                    result.onReceiveValue(null);
                    return true;
                }
                fileResult = result;
                multiple = params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE;
                String accepts = String.join(",", params.getAcceptTypes()).toLowerCase(Locale.ROOT);
                boolean photos = accepts.contains("image/") || accepts.contains(".jpg") || accepts.contains(".png");
                if (photos && params.isCaptureEnabled()) launchCamera();
                else if (photos) {
                    new AlertDialog.Builder(MainActivity.this).setTitle("Adicionar comprovante")
                            .setItems(new String[]{"Fotografar", "Escolher arquivos"}, (dialog, which) -> {
                                if (which == 0) launchCamera();
                                else selectFiles(accepts);
                            })
                            .setOnCancelListener(dialog -> finishFile(null)).show();
                } else selectFiles(accepts);
                return true;
            }
        });
        web.setDownloadListener((url,ua,disposition,mime,length) ->
                notice("Para exportar, use o botão de download do próprio Lattes Assist."));
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(ShellClient.START);
    }

    private void selectFiles(String accepts) {
        // Alguns provedores identificam XML, XSD e RIS como arquivos binários.
        String mime = accepts.equals("image/*") ? "image/*" : "*/*";
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).setType(mime)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, multiple);
        try {
            startActivityForResult(intent, SELECT_FILE);
        } catch (RuntimeException e) {
            finishFile(null);
            notice("O seletor de documentos do Android não está disponível.");
        }
    }

    private void launchCamera() {
        try {
            camera = PhotoProvider.allocate(this);
            Intent intent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE)
                    .putExtra(MediaStore.EXTRA_OUTPUT, camera).addFlags(GRANT_CAPTURE);
            intent.setClipData(ClipData.newRawUri("Foto de comprovante", camera));
            startActivityForResult(intent, CAPTURE_IMAGE);
        } catch (RuntimeException | IOException unavailable) {
            clearCapture(false);
            notice("Câmera indisponível. Você pode selecionar uma foto já tirada.");
            selectFiles("image/*");
        }
    }

    private Uri clearCapture(boolean keep) {
        if (camera == null) return null;
        Uri uri = camera;
        camera = null;
        revokeUriPermission(uri, GRANT_CAPTURE);
        File photo = PhotoProvider.file(this, uri);
        if (photo == null) return null;
        if (keep && photo.length() > 0) {
            consumedPhotos.add(photo);
            return uri;
        }
        photo.delete();
        return null;
    }

    private void finishFile(Uri[] uris) {
        ValueCallback<Uri[]> result = fileResult;
        fileResult = null;
        if (result != null) result.onReceiveValue(uris);
    }

    static boolean isDocument(Uri uri) {
        return uri != null && "content".equals(uri.getScheme()) && uri.getAuthority() != null
                && !PhotoProvider.AUTHORITY.equalsIgnoreCase(uri.getAuthority());
    }

    @Override protected void onActivityResult(int request, int code, Intent data) {
        super.onActivityResult(request, code, data);
        if (request == Exports.CREATE) {
            if (exports != null) exports.chosen(code == RESULT_OK && data != null ? data.getData() : null);
            return;
        }
        if (request == CAPTURE_IMAGE) {
            Uri photo = clearCapture(code == RESULT_OK);
            finishFile(photo == null ? null : new Uri[]{photo});
            if (photo == null && code == RESULT_OK) notice("A câmera não salvou a foto. Tente de novo.");
            return;
        }
        if (request != SELECT_FILE || fileResult == null) return;
        if (code != RESULT_OK || data == null) {
            finishFile(null);
            return;
        }
        ClipData list = data.getClipData();
        int count = list != null ? list.getItemCount() : 1;
        if (count < 1 || count > (multiple ? MAX_INPUTS : 1)) {
            notice("Escolha até " + (multiple ? MAX_INPUTS : 1) + " arquivo(s) por vez.");
            finishFile(null);
            return;
        }
        Uri[] documents = new Uri[count];
        for (int i = 0; i < count; i++) {
            Uri uri = list == null ? data.getData() : list.getItemAt(i).getUri();
            if (!isDocument(uri)) {
                notice("Selecione um documento pelo aplicativo Arquivos.");
                finishFile(null);
                return;
            }
            documents[i] = uri;
        }
        finishFile(documents);
    }

    @Override public void onBackPressed() { navigateBack(); }

    private void navigateBack() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');"
                + "if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true;}"
                + "if(typeof window.laNavigateBack==='function')return !!window.laNavigateBack();"
                + "return false;})()", handled -> {
            if (web == null || "true".equals(handled)) return;
            if (web.canGoBack()) web.goBack();
            else moveTaskToBack(true);
        });
    }

    void notice(String text) {
        if (!isFinishing() && !isDestroyed()) Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }

    void rendererLost() {
        if (web == null || isFinishing()) return;
        disposeWeb();
        new AlertDialog.Builder(this).setTitle("A tela foi interrompida")
                .setMessage("Você pode reabrir os dados salvos. Alterações em andamento podem precisar de revisão.")
                .setPositiveButton("Reabrir", (dialog, which) -> recreate())
                .setNegativeButton("Fechar", (dialog, which) -> finish())
                .setOnCancelListener(dialog -> finish()).show();
    }

    @Override protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    private void disposeWeb() {
        if (exports != null) { exports.destroy(); exports = null; }
        finishFile(null);
        clearCapture(false);
        if (web != null) {
            root.removeView(web);
            web.destroy();
            web = null;
        }
        for (File photo : consumedPhotos) photo.delete();
        consumedPhotos.clear();
    }

    @Override protected void onDestroy() {
        disposeWeb();
        super.onDestroy();
    }
}
