# Algorynth — Data Structure Visualizer — Design System / Panduan Antarmuka

**Versi:** 1.0.0 | **Platform:** Web | **Bahasa UI:** Indonesia | **Target HTML:** `<html lang="id">`

## 1. Visi Desain

Gaya edukatif, bersih, dan fokus pada visualisasi. Palet biru/indigo dengan latar netral, highlight untuk node aktif/hasil, dan status yang tetap terbaca tanpa warna. H1 28–32 px, body 14–16 px, spacing kelipatan 4 px. Visualisasi menjadi area utama; panel operasi dan penjelasan dipisahkan. Kontrol langkah dapat dipause dan diakses keyboard.

## 2. Prinsip

- Informasi utama mudah ditemukan.
- Status tidak hanya dibedakan dengan warna; gunakan label teks, ikon, bentuk, atau pola garis.
- Istilah teknis dijelaskan dengan bahasa Indonesia yang jelas.
- Output konsisten dan sesuai state internal.
- Error/warning memberi arahan, bukan hanya kode internal.
- Tidak ada data yang dibuat-buat; state kosong ditampilkan sebagai kosong.

## 3. Identitas dan Token

Gaya edukatif, bersih, fokus visualisasi. Arah visual: biru/indigo dan latar netral; highlight node aktif/hasil. H1 28–32 px, body 14–16 px, spacing kelipatan 4 px.

Token semantik:

- **Primary/Highlight** untuk kontrol utama atau item aktif.
- **Neutral** untuk latar dan teks.
- **Success** untuk operasi berhasil.
- **Warning** untuk perhatian, termasuk hasil `VALUE_NOT_FOUND` yang bukan error fatal.
- **Danger** untuk gagal/validasi yang ditolak.
- **Info** untuk keterangan tambahan.

Nilai konkret token warna dan typography final ditetapkan saat implementasi UI pada **Tahap 7** dan tidak dikarang pada tahap dokumentasi.

## 4. Layout dan Komponen MVP

MVP memiliki komponen berikut:

- pemilih struktur (Stack, Queue, Singly Linked List, BST);
- form operasi dengan label Indonesia dan input nilai integer;
- area visualisasi SVG/HTML;
- status hasil, output, dan state kosong;
- panel penjelasan langkah dan pseudocode;
- panel Big-O teoretis;
- kontrol playback: maju, mundur, play, pause, "Ulangi langkah", dan "Kosongkan struktur";
- pesan error/warning;
- contoh data dan bantuan singkat penggunaan.

Layout harus responsif. Visualisasi lebar (BST atau Linked List) boleh memakai area scroll horizontal agar label tetap terbaca; jangan mengecilkan teks hingga tidak terbaca.

## 5. UX dan Aksesibilitas

- Seluruh label, pesan, dan kontrol menggunakan bahasa Indonesia.
- Keyboard didukung untuk memilih struktur, mengisi input, menjalankan operasi, dan mengontrol playback; fokus terlihat jelas.
- Label dan contoh input jelas; status error/warning diumumkan dengan `aria-live` yang sesuai.
- Tersedia state success, warning, error, empty, dan completed.
- `VALUE_NOT_FOUND` ditampilkan sebagai warning yang menjelaskan nilai tidak ditemukan, bukan error fatal merah.
- Animasi/playback dapat dihentikan; hormati `prefers-reduced-motion` bila animasi tambahan dipakai.
- Output tidak bergantung pada warna; node aktif, hasil, error, dan warning memiliki penanda tekstual/bentuk.
- Data yang tidak tersedia tidak dibuat-buat.

## 6. Kriteria Penerimaan

- [ ] Tampilan/output konsisten dan berbahasa Indonesia.
- [ ] Status dipahami tanpa warna.
- [ ] Error dan warning memberi arahan yang membedakan error validasi dengan nilai tidak ditemukan.
- [ ] Informasi hasil sesuai data dan state internal.
- [ ] Kontrol playback dapat diakses keyboard.
- [ ] Layout responsif pada ukuran layar relevan.
- [ ] README memiliki contoh tampilan dan penggunaan.

## 7. Tema Gelap (Dark Mode)

- Tema default tetap terang. Preferensi pengguna disimpan di `localStorage`
  kunci `algorynth:theme` (hanya state klien, tanpa telemetry).
- Dark mode diimplementasi sebagai override variabel CSS `--color-*` pada
  `html.dark` di `src/index.css`, sehingga semua utilitas Tailwind (latar,
  teks, border, dan warna SVG melalui variabel CSS) otomatis menyesuaikan
  tanpa menambah kelas `dark:` berulang di setiap komponen.
- Tombol toggle "Tema Gelap / Tema Terang" berada di header aplikasi.
- Kontras teks, latar, border, dan warna node/edge/label SVG dipertahankan di
  kedua tema. Warna latar primer juga memiliki varian foreground
  `--color-on-*`.

## 8. Animasi dan Transisi

- Perubahan status node (warna dan border) menggunakan transisi halus melalui
  kelas `node-transition`.
- Node yang sedang aktif (`active`) mendapat animasi ringan `node-pulse`.
- Seluruh animasi dan transisi dihentikan otomatis saat
  `@media (prefers-reduced-motion: reduce)` aktif.

## 9. Strip Info Live dan Riwayat Operasi Sesi

- Strip metrik live di area Visualizer menampilkan `Ukuran: X/Y`,
  pointer kontekstual (`Top` untuk Stack; `Front`/`Back` untuk Queue;
  `Head`/`Tail` untuk Singly Linked List; `Depth: X/5` untuk BST), dan
  badge `Invariant Valid` yang memverifikasi invariant snapshot node saat ini.
- Riwayat operasi sesi (`history` dari `useSimulation`) ditampilkan dalam
  panel kolapsibel yang dapat discroll, dan otomatis dikosongkan pada
  `CLEAR_STRUCTURE` maupun `LOAD_PRESET`.

## 10. Tindakan Cepat Klik Node

- Node pada Singly Linked List dan BST dapat diklik, dan juga diakses
  keyboard (`Enter` atau `Spasi`) dengan `tabIndex={0}` serta
  `aria-label` yang jelas.
- Klik node otomatis mengisi nilai node ke input nilai pada form operasi,
  sehingga pengguna segera dapat menjalankan `Search` atau `Delete`.
