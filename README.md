# CubeSkin
Create. Customize. Pose. Oleh starnotes studio.

## Menjalankan (Live Server)
1. Buka folder hasil ekstrak di VS Code, pasang ekstensi Live Server.
2. Klik kanan `index.html`, pilih "Open with Live Server".
Jangan dibuka lewat `file://` karena ES Modules akan diblokir. Internet dibutuhkan untuk memuat Three.js dari jsDelivr.

## Deploy ke GitHub Pages
1. Buat repository, unggah semua file ke root.
2. Settings > Pages > Deploy from a branch > `main` / root > Save.

## Struktur
Versi tanpa folder: semua file berada di root.

## Keterbatasan
Belum ada fitur melukis skin. Skin lama 64×32 tidak didukung. Data tersimpan hanya di browser ini, jadi export JSON untuk cadangan.

## Checklist uji
Karakter tampil; kamera putar/zoom/reset; slider dan gizmo; model Slim; import dan export skin; ganti tema lalu muat ulang; simpan project lalu muat ulang; semua export.
