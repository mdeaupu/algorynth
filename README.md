# Algorynth

**Live Demo:** https://algorynth-mdeaupu.vercel.app

**Algorynth** adalah aplikasi web edukatif untuk mengeksplorasi operasi **Stack**, **Queue**, **Singly Linked List**, dan **Binary Search Tree (BST)** melalui visualisasi langkah demi langkah. Setiap operasi menampilkan perubahan state, pseudocode yang sedang aktif, penjelasan proses, serta kompleksitas Big-O teoretis.

Seluruh simulasi berjalan di browser (client-side) tanpa backend, database, akun pengguna, maupun telemetry. Antarmuka dan dokumentasi tersedia dalam bahasa Indonesia.

## Fitur Utama

### Empat struktur data

* **Stack:** `push`, `pop`, dan `peek`.
* **Queue:** `enqueue`, `dequeue`, dan `peekFront`.
* **Singly Linked List:** `insertHead`, `insertTail`, `delete`, dan `search`.
* **Binary Search Tree:** `insert`, `search`, `delete`, `inOrder`, `preOrder`, dan `postOrder`.

### Kanvas Kerja interaktif

* **Zoom berjangkar kursor:** gunakan `Ctrl`/`⌘` + scroll, cubit dua jari pada trackpad/layar sentuh, atau tombol **`+`** / **`−`**.
* **Geser (pan):** drag area kosong kanvas atau gunakan scroll biasa di dalam kanvas.
* **Kontrol kamera:** tombol **`Pas`** untuk menyesuaikan ukuran diagram ke layar dan **`Tengah`** untuk memusatkan tampilan, dengan kisi titik yang ikut bergerak mengikuti kamera.
* **Pilih node cepat:** klik node (atau fokus lalu tekan `Enter`/`Space`) pada Linked List dan BST untuk mengisi kotak **Nilai** secara cepat.

### Kontrol langkah & pemutaran

* Visualisasi dapat diputar otomatis atau dikendalikan manual dengan pilihan kecepatan **Lambat**, **Normal**, dan **Cepat**.
* Kontrol playback mencakup **Sebelumnya**, **Putar/Jeda**, **Berikutnya**, dan **Ulangi**, dilengkapi slider langkah.
* Baris pseudocode yang sedang dieksekusi ditandai secara aktif menggunakan `aria-current="step"`.

### Lembar catatan & kompleksitas

Panel **Catatan** yang dapat dibuka dan ditutup di kanan bawah menyediakan empat tab:

* **Penjelasan**: uraian proses pada setiap langkah.
* **Pseudocode**: alur logika operasi yang dijalankan.
* **Big-O**: kompleksitas waktu dan ruang teoretis.
* **Riwayat**: daftar operasi yang telah dijalankan pada sesi berjalan.

### Preset & input banyak nilai

* Dropdown **Contoh Data** menyediakan preset siap pakai untuk setiap struktur, termasuk kondisi hampir penuh, nilai duplikat pada Linked List, dan BST miring untuk menguji batas kedalaman.
* Pada kanvas kosong, tersedia tombol cepat **Muat Contoh Data** untuk memuat contoh awal.
* Fitur **Tambah banyak nilai** menerima beberapa bilangan bulat yang dipisahkan koma dan berhenti pada nilai pertama yang tidak valid.

### Validasi & pesan kesalahan

Seluruh input dan aturan struktur divalidasi oleh core engine. Operasi yang tidak valid menampilkan pesan **Tidak bisa dijalankan** tanpa merusak state sebelumnya. Jika nilai yang dicari tidak ditemukan, aplikasi menampilkan **Peringatan · nilai tidak ditemukan** sambil tetap mempertahankan langkah penelusuran.

### Pintasan keyboard & tema

| Tombol | Aksi |
| :--- | :--- |
| `Spasi` | Putar atau jeda simulasi (tidak memblokir fokus pada tombol/input) |
| `←` / `→` | Mundur atau maju satu langkah |
| `R` | Mengulang langkah ke awal |
| `+` / `-` / `0` | Zoom in, zoom out, atau `Pas` saat kanvas sedang fokus |

Tersedia tema **Terang** dan **Gelap** dengan kontras konsisten. Status node tidak hanya dibedakan oleh warna, tetapi juga menggunakan bentuk border, simbol, dan label.

## Kompleksitas Big-O

Tabel berikut menunjukkan kompleksitas **teoretis**, bukan hasil benchmark runtime. `n` menyatakan jumlah node.

| Struktur data | Operasi | Kompleksitas waktu (Avg / Worst) | Kompleksitas ruang |
| :--- | :--- | ---: | ---: |
| Stack | `push`, `pop`, `peek` | `O(1)` | `O(1)` |
| Queue | `enqueue`, `dequeue`, `peekFront` | `O(1)` | `O(1)` |
| Singly Linked List | `insertHead`, `insertTail`\* | `O(1)` | `O(1)` |
| Singly Linked List | `delete`, `search` | `O(n)` (best `O(1)`) | `O(1)` |
| BST | `insert`, `search`, `delete`† | `O(log n)` rata-rata, `O(n)` worst | `O(1)` |
| BST | `inOrder`, `preOrder`, `postOrder` | `O(n)` | `O(n)` |

*\* `insertTail` bernilai `O(1)` karena menjaga pointer `tail`.*  
*† Kompleksitas ruang `O(1)` karena `insert`, `search`, dan `delete` diimplementasikan secara iteratif.*

## Teknologi dan struktur proyek

Algorynth dibangun menggunakan:

* **TypeScript** (strict mode)
* **React 19** dan **Vite 8**
* **Tailwind CSS v4** (`@tailwindcss/vite`)
* **SVG dan HTML** dengan native browser APIs (Pointer Events, Wheel Events, ResizeObserver)
* **Vitest**, jsdom, React Testing Library, dan `@testing-library/jest-dom`
* **ESLint** (flat config dengan aturan batas modul)

Kode dipisahkan berdasarkan tanggung jawab agar logika struktur data terisolasi dari antarmuka:

```text
src/
  core/        # Logika murni: engine struktur data, validator,
               # constants, pseudocode, samples, dan layout BST (+ unit tests)
  controller/  # Reducer dan hook simulasi: state, playback, riwayat (+ tests)
  components/  # UI: kontrol operasi, kamera PanZoomSurface, visualizer,
               # serta panel penjelasan, pseudocode, Big-O, dan riwayat (+ tests)
  models/      # Tipe model internal kanonik
  App.tsx      # Komposisi halaman Kanvas Kerja
  App.test.tsx # Integration & smoke test React Testing Library
```

`src/core/` dan `src/models/` tidak mengimpor React maupun modul UI/controller. Batas ini dijaga melalui aturan ESLint. Visualisasi diturunkan dari `OperationStep` yang dihasilkan oleh core sehingga state internal menjadi sumber kebenaran setiap langkah.

## Menjalankan proyek

### Prasyarat

* Node.js 22
* npm

### Instalasi dan development

```bash
npm ci
npm run dev
```

Development server Vite berjalan pada alamat default `http://localhost:5173`.

### Build dan preview

```bash
npm run build
npm run preview
```

`npm run build` menjalankan typecheck (`tsc -b`) sebelum menghasilkan build produksi di direktori `dist/`. Gunakan `npm run preview` untuk mencoba hasil build secara lokal.

### Testing, lint, dan typecheck

```bash
npm test                              # Jalankan seluruh test Vitest sekali jalan
npm run test:watch                    # Jalankan Vitest dalam mode watch
npm run lint                          # Jalankan ESLint
npx tsc --noEmit -p tsconfig.app.json # Typecheck aplikasi
npx tsc --noEmit -p tsconfig.node.json # Typecheck konfigurasi Vite
```

GitHub Actions menjalankan CI melalui `.github/workflows/ci.yml` pada setiap push ke `main` dan pull request (mencakup `npm ci`, typecheck app & node, lint, test, dan build).

## Batasan versi saat ini

* **Penyimpanan sesi:** state berada di memori browser dan hilang saat halaman di-refresh. Belum tersedia backend, database, login, penyimpanan cloud, maupun impor/ekspor file.
* **Rentang nilai:** hanya menerima bilangan bulat `-999` hingga `999`. Nilai kosong, desimal, notasi eksponen, dan karakter lain ditolak.
* **Kapasitas node:** Stack, Queue, dan Singly Linked List maksimal 12 node; BST maksimal 15 node.
* **Kedalaman BST:** maksimal 5 edge (root pada depth `0`). Penambahan yang melampaui batas ditolak dengan `DEPTH_LIMIT_EXCEEDED`.
* **Nilai duplikat:** Stack, Queue, dan Linked List menerima nilai duplikat; BST menolaknya dengan `DUPLICATE_VALUE`.
* **Di luar cakupan:** Graph, Heap, AVL, kuis, leaderboard, analytics, dan telemetry.

## Lisensi

Algorynth dirilis di bawah [MIT License](./LICENSE).

© 2026 M. Dezan Audiza Putra.