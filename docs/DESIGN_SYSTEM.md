# Algorynth — Data Structure Visualizer — Design System / Panduan Antarmuka

**Versi:** 1.0.0 | **Platform:** Web | **Bahasa UI:** Indonesia | **Target HTML:** `<html lang="id">`

## 1. Visi Desain

Gaya **Kanvas Kerja (Arah B)**: netral matte dingin (grafit-abu kehijauan) dengan satu aksen amber untuk kontrol utama dan item aktif. Kanvas mendominasi layar; panel dan kontrol memakai pemisah hairline, bukan kartu mengambang. Kontras mengikuti WCAG AA (teks normal ≥ 4.5:1), status tidak pernah bergantung pada warna saja, dan hue status konsisten di tema terang maupun gelap (`found`/`success` hijau, `warning` amber-oranye, `danger` rose, `info` biru). Spacing kelipatan 4 px. Visualisasi menjadi area utama; kontrol langkah dapat dipause dan diakses keyboard.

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
| `--color-canvas` | `#eceeea` | Latar halaman / kanvas |
| `--color-surface` | `#f7f8f5` | Latar panel dan komponen |
| `--color-surface-muted` | `#e4e8e4` | Latar area non-aktif / ringan |
| `--color-border` | `#c6cecb` | Garis pemisah hairline |
| `--color-border-strong` | `#87918e` | Garis tegas, dot-grid, edge SVG |
| `--color-ink` | `#16191b` | Teks utama |
| `--color-ink-muted` | `#5a6063` | Teks sekunder / metadata |
| `--color-primary` | `#9a4a06` | Kontrol utama / item aktif (amber) |
| `--color-primary-hover` | `#7c3b05` | Hover kontrol utama |
| `--color-primary-soft` | `#f8ebda` | Latar aktif lembut |
| `--color-on-primary` | `#ffffff` | Teks di atas primer terang |
| `--color-info` | `#1e4e79` | Keterangan |
| `--color-success` | `#166534` | Berhasil / ditemukan |
| `--color-warning` | `#b45309` | Perhatian / nilai tidak ditemukan |
| `--color-danger` | `#9f1239` | Gagal validasi |

**Warna semantik (Tema Gelap, `html.dark`)**

| Token | Nilai | Catatan |
|---|---|---|
| `--color-canvas` | `#111417` | Kanvas |
| `--color-surface` | `#181c1f` | Panel |
| `--color-surface-muted` | `#22282b` | Area ringan |
| `--color-border` | `#2c3438` | Hairline |
| `--color-border-strong` | `#5d6b72` | Garis tegas / dot-grid |
| `--color-ink` | `#e7e9e4` | Teks utama |
| `--color-ink-muted` | `#98a2a0` | Teks sekunder |
| `--color-primary` | `#f59e0b` | Amber terang |
| `--color-primary-hover` | `#fbbf24` | Hover |
| `--color-primary-soft` | `#3a2b12` | Latar aktif lembut |
| `--color-on-primary` | `#111417` | **Tinta gelap di atas amber, bukan putih** |
| `--color-info` / `-soft` | `#7db7e5` / `#162c3c` | Keluarga biru |
| `--color-success` / `-soft` | `#4ade80` / `#12362a` | Keluarga hijau |
| `--color-warning` / `-soft` | `#fb923c` / `#3d2712` | Keluarga amber-oranye |
| `--color-danger` / `-soft` | `#fb7185` / `#401a26` | Keluarga rose |

Semua pasangan `--color-on-*` pada tema gelap memakai `#111417` (kontras `info` 8.6:1, `success` 10.6:1, `warning` 8.2:1, `danger` 6.9:1, `primary` 8.6:1). Hue status di tema gelap adalah versi lebih terang dari hue yang sama di tema terang, bukan warna acak baru.

**Kontras acuan (Tema Terang)** — `ink` di atas `canvas`/`surface` 15.1–16.6:1; `ink-muted` di atas `canvas`/`surface` 5.5–6.0:1; `primary` di atas `surface` 5.9:1 dan `#ffffff` di atas `primary` 6.3:1; status di atas `surface` 6.7–8.1:1. Perubahan token wajib dihitung ulang.

**Alias kompatibilitas**: nama token lama (`--color-canvas`, `--color-surface`, `--color-ink`, dst.) dipertahankan; nilai dan peran semantiknya sama. Komponen yang belum dimigrasi ke utility baru tetap valid tanpa perubahan.

**Tipografi (tanpa dependency baru)**

- Judul: serif — `Georgia, Cambria, "Times New Roman", serif` (`font-serif`).
- UI: sans sistem — `ui-sans-serif, system-ui, …` (`font-sans`, default).
- Angka, kode, dan Big-O: monospace tabular — `ui-monospace, Consolas, Menlo, monospace` (`font-mono`). `body` sudah memakai `font-variant-numeric: tabular-nums` sehingga data, indeks, ukuran, langkah, dan Big-O sejajar di semua komponen.

**Skala tipografi**

| Peran | Ukuran | Utility |
|---|---|---|
| Metadata, label status, legenda | 12 px (`--text-meta`) | `text-meta` |
| Kontrol, tab, teks rapat | 14 px | `text-sm` |
| Body / paragraf | 16 px | `text-base` |
| Subjudul | 18 px | `text-lg` |
| Judul halaman (H1) | 20 px | `text-xl` |

- **Minimum 12 px** untuk semua teks yang terlihat, termasuk metadata dan legenda. Ukuran 9–10 px (`text-[9px]`, `text-[10px]`) dianggap utang desain dan dimigrasi bertahap ke `text-meta` atau `text-sm` (sisa ukuran lama dilacak saat redesign komponen).
- Utility `text-meta` (0.75rem, line-height 1.35) menjadi satu-satunya ukuran kecil baru.

**Motion token**

- `--ease-standard: cubic-bezier(0.2, 0.8, 0.2, 1)` — kurva default untuk semua transisi.
- `--duration-fast: 120ms` (hover/pressed), `--duration-base: 200ms` (status node, buka-tutup).
- Tailwind default transisi diarahkan ke kurva dan durasi ini lewat `@theme`, sehingga `transition-colors` mengikuti tanpa kelas tambahan.

**Radius dan kedalaman**

- Radius tajam: `4px` (`rounded`) atau `2px` (`rounded-sm`) untuk komponen kecil.
- Buang `rounded-2xl` dan `shadow-sm` pada panel/kontrol agar tidak ada kesan card plastik; gunakan border hairline `1px` (`border-border`) sebagai pemisah.

**Tekstur kanvas**

- `.canvas-drafting` di `src/index.css`: dot-grid halus lewat `radial-gradient` warna `--color-border-strong` pada latar `--color-canvas`, untuk area Visualizer.

**Safe-area kamera kanvas**

- Kanvas (`min-h-[340px]`) tidak boleh memotong node, label, pointer, atau badge status di tepi: sisakan padding aman minimal 8 px (16 px di `sm:` ke atas) di sekeliling gambar.
- Visualisasi lebar (BST, Linked List) memakai `overflow-x-auto` pada pembungkus dan `inline-flex min-w-max` / SVG `max-w-none` sehingga pengguna bisa menggeser; **jangan** mengecilkan font atau node untuk memaksa muat.
- Semua node dan label harus berada utuh di dalam `viewBox`/batas gulir; label pointer (`Top`, `Front`, `Back`, `Head`, `Tail`) dan nomor indeks tidak boleh terpotong atau menumpuk node.
- Area aman atas kanvas dikecualikan dari kontrol mengambang; kontrol playback berada di bawah kanvas, bukan menimpa node.
- Jika kamera/zoom ditambahkan kelak, batas pan harus menahan konten di dalam area aman di atas dan tidak boleh menggeser node ke balik header/info strip.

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

- **Kurva tunggal**: `--ease-standard: cubic-bezier(0.2, 0.8, 0.2, 1)`. Durasi: `--duration-fast: 120ms` untuk hover/pressed, `--duration-base: 200ms` untuk status node dan buka-tutup.
- Perubahan status node (warna, border, transform) memakai transisi `node-transition` dengan token di atas.
- Node aktif (`active`) memakai `node-active` (geser -2 px) ditambah `node-pulse`: cincin `::after` yang hanya menganimasikan `transform: scale` dan `opacity` — tidak ada animasi `box-shadow`, `width`, atau `top/left`, sehingga berjalan di compositor dan tidak memicu layout.
- Satu-satunya animasi berulang adalah `node-pulse` (siklus 1,6 dtk). Tidak ada animasi dekoratif di kanvas.
- `@media (prefers-reduced-motion: reduce)` mematikan seluruh transisi/animasi, menghapus `node-transition`, mematikan `node-pulse::after`, dan menghilangkan `transform` pada `node-active`. Status aktif tetap terbaca lewat ring, label, dan simbol.
- Motion tidak boleh menjadi satu-satunya penanda state; warna + label/simbol tetap wajib.

## 9. Strip Info Live dan Riwayat Operasi Sesi

- Strip metrik live di area Visualizer menampilkan `Ukuran: X/Y`, pointer kontekstual (`Top` untuk Stack; `Front`/`Back` untuk Queue; `Head`/`Tail` untuk Singly Linked List; `Depth: X/5` untuk BST), dan badge `Invariant Valid` yang memverifikasi invariant snapshot node saat ini.
- Riwayat operasi sesi (`history` dari `useSimulation`) ditampilkan dalam panel kolapsibel yang dapat discroll, dan otomatis dikosongkan pada `CLEAR_STRUCTURE` maupun `LOAD_PRESET`.

## 10. Tindakan Cepat Klik Node

- Node pada Singly Linked List dan BST dapat diklik, dan juga diakses keyboard (`Enter` atau `Spasi`) dengan `tabIndex={0}` serta `aria-label` yang jelas.
- Klik node otomatis mengisi nilai node ke input nilai pada form operasi, sehingga pengguna segera dapat menjalankan `Search` atau `Delete`.
