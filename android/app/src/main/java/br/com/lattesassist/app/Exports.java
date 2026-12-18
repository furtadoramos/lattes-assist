package br.com.lattesassist.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.webkit.MimeTypeMap;
import android.webkit.WebMessage;
import android.webkit.WebMessagePort;
import android.webkit.WebView;

import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** O seletor do sistema autoriza cada arquivo. Um bloco só sai após confirmação do anterior. */
final class Exports {
    static final int CREATE = 103;
    private static final long MAX_BYTES = 128L * 1024 * 1024;
    private static final int MAX_BLOCK = 49152;
    private final MainActivity activity;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService writer = Executors.newSingleThreadExecutor();
    private WebMessagePort port;
    private Transfer transfer;
    private boolean pickerOpen;
    private int generation;
    private final Runnable expired = () -> fail("A transferência demorou demais. Exporte novamente.");

    private static final class Transfer {
        final long total;
        long written;
        boolean ready;
        OutputStream output;
        Transfer(long total) { this.total = total; }
        void close() throws IOException {
            if (output != null) {
                OutputStream stream = output;
                output = null;
                stream.close();
            }
        }
    }

    Exports(MainActivity activity) { this.activity = activity; }

    void attach(WebView view) {
        if (port != null) return;
        final int document = ++generation;
        String token = UUID.randomUUID().toString();
        StringBuilder js = new StringBuilder();
        try (InputStream source = activity.getAssets().open("native/downloads.js");
             InputStreamReader text = new InputStreamReader(source, StandardCharsets.UTF_8)) {
            char[] block = new char[4096];
            int count;
            while ((count = text.read(block)) != -1) js.append(block, 0, count);
        } catch (IOException missing) {
            activity.notice("O recurso de exportação está indisponível.");
            return;
        }
        view.evaluateJavascript(js.toString().replace("__LA_CHANNEL__", token), installed -> {
            if (document != generation || port != null || !ShellClient.isApp(view.getUrl())) return;
            if (!"true".equals(installed)) {
                activity.notice("Não foi possível iniciar as exportações.");
                return;
            }
            WebMessagePort[] pair = view.createWebMessageChannel();
            port = pair[0];
            port.setWebMessageCallback(new WebMessagePort.WebMessageCallback() {
                @Override public void onMessage(WebMessagePort from, WebMessage message) {
                    if (document == generation && port != null) receive(message.getData());
                }
            });
            view.postWebMessage(new WebMessage(token, new WebMessagePort[]{pair[1]}),
                    Uri.parse(ShellClient.ORIGIN));
        });
    }

    private void receive(String message) {
        if (message == null || message.isEmpty() || message.length() > 65537) {
            fail("Bloco de exportação inválido.");
            return;
        }
        if (transfer == null && message.charAt(0) == 'B') {
            begin(message.substring(1));
            return;
        }
        Transfer t = transfer;
        if (t == null || !t.ready || pickerOpen) return;
        main.removeCallbacks(expired);
        t.ready = false;
        if (message.equals("F") && t.written == t.total) {
            writer.execute(() -> {
                try {
                    t.close();
                    main.post(() -> {
                        if (transfer != t) return;
                        transfer = null;
                        reply("saved");
                        activity.notice("Arquivo salvo.");
                    });
                } catch (IOException | RuntimeException e) { writeError(t); }
            });
        } else if (message.charAt(0) == 'C' && message.length() > 1) {
            writer.execute(() -> {
                try {
                    byte[] bytes = Base64.decode(message.substring(1), Base64.NO_WRAP);
                    if (bytes.length == 0 || bytes.length > MAX_BLOCK || bytes.length + t.written > t.total) {
                        throw new IOException("Tamanho inválido");
                    }
                    t.output.write(bytes);
                    t.written += bytes.length;
                    main.post(() -> next(t));
                } catch (IOException | RuntimeException e) { writeError(t); }
            });
        } else fail("Exportação incompleta. Descarte o arquivo parcial.");
    }

    private void begin(String metadata) {
        if (pickerOpen || metadata.length() > 2048) {
            fail("Aguarde o fim da exportação.");
            return;
        }
        try {
            JSONObject meta = new JSONObject(metadata);
            long length = meta.getLong("size");
            String name = meta.getString("name").replaceAll("[\\p{Cntrl}\\p{Cf}/\\\\:*?\"<>|]", "_").trim();
            if (length < 0 || length > MAX_BYTES || name.isEmpty() || name.startsWith(".") || name.length() > 192) {
                fail("Nome inválido ou arquivo maior que 128 MB.");
                return;
            }
            String ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
            String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
            if (mime == null) mime = "application/octet-stream";
            Intent pick = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType(mime)
                    .putExtra(Intent.EXTRA_TITLE, name);
            transfer = new Transfer(length);
            pickerOpen = true;
            activity.startActivityForResult(pick, CREATE);
        } catch (Exception error) {
            pickerOpen = false;
            fail("Não foi possível escolher o destino.");
        }
    }

    void chosen(Uri uri) {
        pickerOpen = false;
        Transfer t = transfer;
        if (t == null) return;
        if (uri == null) {
            transfer = null;
            reply("cancel");
            return;
        }
        if (!MainActivity.isDocument(uri)) {
            fail("Selecione um destino pelo aplicativo Arquivos.");
            return;
        }
        writer.execute(() -> {
            try {
                t.output = activity.getContentResolver().openOutputStream(uri, "wt");
                if (t.output == null) throw new IOException("Destino indisponível");
                main.post(() -> next(t));
            } catch (IOException | RuntimeException error) { writeError(t); }
        });
    }

    private void writeError(Transfer t) {
        main.post(() -> {
            if (transfer == t) fail("Falha ao gravar. Descarte o arquivo incompleto e tente de novo.");
        });
    }

    private void next(Transfer t) {
        if (transfer != t) return;
        t.ready = true;
        main.postDelayed(expired, 60000);
        reply("next");
    }

    private void reply(String value) {
        if (port != null) port.postMessage(new WebMessage(value));
    }

    private void cancel() {
        main.removeCallbacks(expired);
        Transfer t = transfer;
        transfer = null;
        if (t != null) writer.execute(() -> {
            try { t.close(); } catch (IOException | RuntimeException ignored) {}
        });
    }

    private void fail(String error) {
        cancel();
        reply("error");
        activity.notice(error);
    }

    void detach() {
        generation++;
        cancel();
        if (port != null) { port.close(); port = null; }
    }

    void destroy() {
        detach();
        writer.shutdown();
    }
}
