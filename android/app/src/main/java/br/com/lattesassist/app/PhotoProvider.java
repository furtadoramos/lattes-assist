package br.com.lattesassist.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.UUID;

/** Só compartilha a imagem temporária previamente criada para a captura atual. */
public final class PhotoProvider extends ContentProvider {
    static final String AUTHORITY = "br.com.lattesassist.app.capture";
    private static File directory(Context context) {
        return new File(context.getCacheDir(), "camera");
    }

    static Uri allocate(Context context) throws IOException {
        File folder = directory(context);
        if (!folder.mkdirs() && !folder.isDirectory()) throw new IOException("Pasta indisponível");
        File shot = new File(folder, UUID.randomUUID().toString() + ".jpg");
        if (!shot.createNewFile()) throw new IOException("Imagem indisponível");
        return new Uri.Builder().scheme("content").authority(AUTHORITY)
                .appendPath(shot.getName()).build();
    }

    static void expire(Context context) {
        File[] files = directory(context).listFiles();
        long cutoff = System.currentTimeMillis() - 86400000L;
        if (files != null) {
            for (File f : files) if (f.lastModified() < cutoff) f.delete();
        }
    }

    static File file(Context context, Uri u) {
        if (u == null || !"content".equals(u.getScheme()) || !AUTHORITY.equals(u.getEncodedAuthority())
                || u.getQuery() != null || u.getFragment() != null || u.getEncodedPath() == null
                || !u.getEncodedPath().matches("/[0-9a-f-]{36}\\.jpg")) return null;
        File f = new File(directory(context), u.getLastPathSegment());
        return f.isFile() ? f : null;
    }

    @Override public boolean onCreate() { return true; }

    @Override public String getType(Uri uri) {
        return file(getContext(), uri) == null ? null : "image/jpeg";
    }

    @Override public Cursor query(Uri uri, String[] projection, String selection,
                                  String[] args, String sort) {
        File photo = file(getContext(), uri);
        if (photo == null) return null;
        if (projection == null) projection = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor result = new MatrixCursor(projection);
        MatrixCursor.RowBuilder row = result.newRow();
        for (String key : projection) {
            if (OpenableColumns.DISPLAY_NAME.equals(key)) row.add(photo.getName());
            else if (OpenableColumns.SIZE.equals(key)) row.add(photo.length());
            else row.add(null);
        }
        return result;
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File shot = file(getContext(), uri);
        if (shot == null) throw new FileNotFoundException();
        int flags = ParcelFileDescriptor.parseMode(mode) & ~ParcelFileDescriptor.MODE_CREATE;
        return ParcelFileDescriptor.open(shot, flags);
    }

    @Override public Uri insert(Uri uri, ContentValues data) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues data, String s, String[] args) { return 0; }
    @Override public int delete(Uri uri, String s, String[] args) { return 0; }
}
