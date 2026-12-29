# Algorynth — Data Structure Visualizer — Design System / Panduan Antarmuka

**Versi:** 1.0.0 | **Platform:** Web | **Bahasa UI:** Indonesia | **Target HTML:** `<html lang="id">`

## 1. Visi Desain

Gaya **Warm Editorial / Technical Monograph**: edukatif, bersih, dan fokus pada visualisasi sebagai kanvas utama. Palet tanah hangat (copper/coklat kekuningan) dengan kontras yang telah disesuaikan WCAG AA, highlight node aktif/hasil, dan status yang tetap terbaca tanpa warna. H1 20–30 px, body 12–16 px, spacing kelipatan 4 px. Visualisasi menjadi area utama; panel operasi dan penjelasan dipisahkan. Kontrol langkah dapat dipause dan diakses keyboard.

## 2. Prinsip

- Informasi utama mudah ditemukan.
- Status tidak hanya dibedakan dengan warna; gunakan label teks, ikon, bentuk, atau pola garis.
- Istilah teknis dijelaskan dengan bahasa Indonesia yang jelas.
- Output konsisten dan sesuai state internal.
- Error/warning memberi arahan, bukan hanya kode internal.
- Tidak ada data yang dibuat-buat; state kosong ditampilkan sebagai kosong.

## 3. Identitas, Token, dan Tipografi

**Warna semantik (Tema Terang)**

| Token | Nilai | Digunakan untuk |
|---|---|---|
| `--color-canvas` | `#f4efe6` | Latar halaman |
| `--color-surface` | `#faf6ef` | Latar komponen |
| `--color-surface-muted` | `#efe9e0` | Latar area non-aktif / ringan |
| `--color-border` | `#c9bba3` | Garis pemisah |
| `--color-border-strong` | `#9c8a74` | Garis tegas / legacy |
| `--color-ink` | `#26201a` | Teks utama |
| `--color-ink-muted` | `#615749` | Teks sekunder |
| `--color-primary` | `#9a4e10` | Kontrol utama / item aktif |
| `--color-primary-hover` | `#7d3e0a` | Hover kontrol utama |
| `--color-primary-soft` | `#efe1cd` | Latar aktif lembut (copper) |
| `--color-on-primary` | `#ffffff` | Teks di atas primer |
| `--color-info` | `#1a4971` | Keterangan |
| `--color-success` | `#256b42` | Berhasil / ditemukan |
| `--color-warning` | `#92400e` | Perhatian / nilai tidak ditemukan |
| `--color-danger` | `#a61b1b` | Gagal validasi |

**Warna semantik (Tema Gelap, `html.dark`)** — kontras menyesuaikan, latar mendalam `#171411` / `#211d18`, primary `#d9822b`, semantic lainnya menyesuaikan agar kontras teks tetap tinggi di kedua tema.

**Tipografi (tanpa dependency baru)**

- Judul: serif — `Georgia, Cambria, "Times New Roman", serif` (`font-serif`).
- UI: sans sistem — `ui-sans-serif, system-ui, …` (`font-sans`, default).
- Angka, kode, dan Big-O: monospace tabular — `ui-monospace, Consolas, Menlo, monospace` (`font-mono` + `tabular-nums`).

**Radius dan kedalaman**

- Radius tajam: `4px` (`rounded`) atau `2px` (`rounded-sm`) untuk komponen kecil.
- Buang `rounded-2xl` dan `shadow-sm` pada panel/kontrol agar tidak ada kesan card plastik; gunakan border hairline `1px` (`border-border`) sebagai pemisah.

**Tekstur kanvas**

- `.canvas-drafting` di `src/index.css`: dot-grid halus lewat `radial-gradient` warna `--color-border-strong` pada latar `--color-canvas`, untuk area Visualizer.

## 4. Layout dan Komponen MVP

MVP memiliki komponen berikut:

- pemilih struktur (Stack, Queue, Singly Linked List, BST);
- form operasi dengan label Indonesia dan input nilai integer;
- area visualisasi SVG/HTML dengan tekstur dot-grid;
- status hasil, output, dan state kosong;
- panel penjelasan langkah dan pseudocode;
- panel Big-O teoretis;
- kontrol playback: maju, mundur, play, pause, "Ulangi langkah", dan "Kosongkan struktur";
- pesan error/warning;
- contoh data dan bantuan singkat penggunaan.

**Layout Workbench (Tahap 7.6A)**

- Header 1 baris ringkas (`h-14` desktop, adaptif mobile): judul **Algorynth** (serif) + badge `v1.0` di kiri, `StructureSelector` ringkas di tengah (sub-bar tipis di mobile), tombol toggle Tema di kanan.
- Grid utama `grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]` dengan garis pemisah hairline `1px` tegas, bukan tumpukan card berjarak jauh:
  - Kolom kiri: `Visualizer` (kanvas `min-h-[340px]`) → `PlaybackControls` (1 baris horizontal penuh tepat di bawah kanvas) → dock bawah 2 kolom sejajar (`ExplanationPanel` + `PseudocodePanel` — tersedia langsung dalam viewport 1280×720).
  - Kolom kanan (Inspector Sidebar `340px`): `OperationForm` ringkas → `ComplexityPanel` (grid monospace kompak) → `HistoryPanel` (ringkas, scrollable).
- Footer 1 baris minimalis: `Algorynth · Interactive Data Structure Visualizer · Client-side`.

Layout harus responsif. Visualisasi lebar (BST atau Linked List) boleh memakai area scroll horizontal agar label tetap terbaca; jangan mengecilkan teks hingga tidak terbaca.

## 5. UX dan Aksesibilitas

- Seluruh label, pesan, dan kontrol menggunakan bahasa Indonesia.
- Keyboard didukung untuk memilih struktur, mengisi input, menjalankan operasi, dan mengontrol playback; fokus terlihat jelas (`:focus-visible`).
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

- Tema default tetap terang. Preferensi pengguna disimpan di `localStorage` kunci `algorynth:theme` (hanya state klien, tanpa telemetry).
- Dark mode diimplementasi sebagai override variabel CSS `--color-*` pada `html.dark` di `src/index.css`, sehingga semua utilitas Tailwind (latar, teks, border, dan warna SVG melalui variabel CSS) otomatis menyesuaikan tanpa menambah kelas `dark:` berulang di setiap komponen.
- Tombol toggle "Tema Gelap / Tema Terang" berada di header aplikasi.
- Kontras teks, latar, border, dan warna node/edge/label SVG dipertahankan di kedua tema. Warna latar primer juga memiliki varian foreground `--color-on-*`.

## 8. Animasi dan Transisi

- Perubahan status node (warna dan border) menggunakan transisi halus melalui kelas `node-transition`.
- Node yang sedang aktif (`active`) mendapat animasi ringan `node-pulse`.
- Seluruh animasi dan transisi dihentikan otomatis saat `@media (prefers-reduced-motion: reduce)` aktif.

## 9. Strip Info Live dan Riwayat Operasi Sesi

- Strip metrik live di area Visualizer menampilkan `Ukuran: X/Y`, pointer kontekstual (`Top` untuk Stack; `Front`/`Back` untuk Queue; `Head`/`Tail` untuk Singly Linked List; `Depth: X/5` untuk BST), dan badge `Invariant Valid` yang memverifikasi invariant snapshot node saat ini.
- Riwayat operasi sesi (`history` dari `useSimulation`) ditampilkan dalam panel kolapsibel yang dapat discroll, dan otomatis dikosongkan pada `CLEAR_STRUCTURE` maupun `LOAD_PRESET`.

## 10. Tindakan Cepat Klik Node

- Node pada Singly Linked List dan BST dapat diklik, dan juga diakses keyboard (`Enter` atau `Spasi`) dengan `tabIndex={0}` serta `aria-label` yang jelas.
- Klik node otomatis mengisi nilai node ke input nilai pada form operasi, sehingga pengguna segera dapat menjalankan `Search` atau `Delete`.
