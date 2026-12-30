# Algorynth - PRD

**Versi:** 1.0.0 | **Platform:** Web | **Estimasi MVP:** 3–4 minggu | **Bahasa UI/README:** Indonesia

## 1. Ringkasan

Algorynth adalah proyek portfolio satu developer untuk mata kuliah/kategori **Struktur Data**. Aplikasi web edukatif ini memvisualisasikan operasi Stack, Queue, Singly Linked List, dan Binary Search Tree (BST) langkah demi langkah. Stack target: TypeScript, React, Vite, Tailwind CSS, dan SVG/HTML. Seluruh simulasi berjalan di sisi klien tanpa backend, database, login, atau telemetry.

## 2. Masalah

Struktur data sulit dipahami melalui teks dan diagram statis. Pengguna perlu melihat perubahan state ketika operasi dijalankan, termasuk langkah pemeriksaan, perubahan pointer, dan hasil akhir.

## 3. Tujuan

Membangun aplikasi web yang dapat didemonstrasikan, akurat, teruji, dan menunjukkan kompetensi teknis yang relevan. Pengguna harus dapat memahami hubungan antara operasi, langkah visual, penjelasan, dan kompleksitas Big-O teoretis.

## 4. Ruang Lingkup MVP

**Termasuk:**

- Stack: `push`, `pop`, `peek`.
- Queue: `enqueue`, `dequeue`, `peekFront`.
- Singly Linked List: `insertHead`, `insertTail`, `delete`, `search`.
- Binary Search Tree: `insert`, `search`, `delete`, traversal `inOrder`, `preOrder`, `postOrder`.
- Input nilai integer `-999` sampai `999` dengan validasi ketat di core.
- Contoh data untuk setiap struktur.
- Visualisasi langkah, penjelasan operasi, highlight, pseudocode/penjelasan, dan panel Big-O teoretis.
- Mode langkah: maju, mundur, play, pause, "Ulangi langkah", dan "Kosongkan struktur".
- Penanganan error validasi, underflow, duplikat BST, kapasitas/kedalaman, dan nilai tidak ditemukan.
- State keempat struktur disimpan terpisah di memori selama sesi browser.

**Tidak termasuk:**

Login, database, cloud save, file/JSON import/export, compiler online, Graph, Heap, AVL, quiz, leaderboard, analytics, dan telemetry.

## 5. Kebutuhan Fungsional

- **FR-01 Pemilihan struktur:** pengguna dapat memilih Stack, Queue, Singly Linked List, atau BST. Hanya operasi yang didukung struktur terpilih yang ditampilkan dan dapat dijalankan.
- **FR-02 Validasi input:** nilai input divalidasi ketat di core sesuai `docs/BUSINESS_RULES.md`; UI tidak menjadi satu-satunya lapisan validasi.
- **FR-03 Eksekusi operasi:** core menjalankan operasi sesuai aturan dan invariant struktur data.
- **FR-04 Hasil dan visualisasi:** aplikasi menampilkan langkah, status node, output, dan state akhir yang sinkron dengan state internal.
- **FR-05 Penjelasan:** aplikasi menampilkan deskripsi langkah, pseudocode/penjelasan yang sesuai, dan Big-O teoretis untuk operasi aktif.
- **FR-06 Kontrol simulasi:** pengguna dapat maju/mundur langkah, play/pause, "Ulangi langkah" ke step 0, dan "Kosongkan struktur".
- **FR-07 Penanganan kesalahan:** input invalid, operasi ilegal, underflow, duplikat BST, kapasitas/kedalaman, dan nilai tidak ditemukan ditangani secara terkontrol.
- **FR-08 Contoh data:** pengguna dapat memuat contoh data yang valid untuk struktur terpilih.
- **FR-09 State per struktur:** berpindah tab struktur tidak menghapus progres struktur lain dan otomatis mem-pause playback yang sedang berjalan.
- **FR-10 Bahasa:** seluruh teks UI dan README menggunakan bahasa Indonesia; elemen `<html>` menggunakan `lang="id"`.

## 6. User Story dan Kriteria Penerimaan

- **Menjalankan operasi inti:** pengguna dapat menjalankan operasi yang didukung struktur aktif. Kriteria: hasil sesuai aturan, input valid, dan state akhir benar.
- **Memahami hasil:** pengguna dapat mengikuti langkah visual dan penjelasan. Kriteria: output, highlight, pseudocode/penjelasan, dan Big-O merujuk operasi yang sama.
- **Menangani input salah:** pengguna mendapat pesan yang jelas saat input atau operasi tidak valid. Kriteria: error memberi arahan, aplikasi tidak crash, dan state tidak berubah untuk error validasi/aturan.
- **Mengontrol playback:** pengguna dapat mengulang langkah tanpa menghapus struktur dan mengosongkan struktur untuk memulai sesi baru. Kriteria: tidak ada state playback yang saling bertentangan.
- **Mencari nilai yang tidak ada:** pengguna tetap melihat langkah penelusuran. Kriteria: search/delete yang tidak menemukan nilai mengembalikan status tidak ditemukan, tidak mengubah state, dan ditampilkan sebagai peringatan.

## 7. Alur

Pilih struktur → pilih operasi dan/atau isi nilai → validasi di core → jalankan engine → tampilkan langkah, hasil, penjelasan, dan Big-O → navigasi langkah/play/pause → "Ulangi langkah" atau "Kosongkan struktur". Operasi baru yang valid dijalankan dari state akhir operasi sebelumnya. Error validasi/aturan tidak membuat run langkah baru dan tidak mengubah state.

## 8. Data dan Aturan

MVP tidak memakai database. State disimpan dalam memori browser dan hilang saat halaman di-refresh. Tujuh model internal kanonik adalah `StructureType`, `OperationRequest`, `OperationResult`, `OperationStep`, `NodeModel`, `VisualizationState`, dan `ComplexityInfo`.

Aturan rinci—nilai input, kapasitas, duplikasi, operasi kanonik, semantik error, reset, perpindahan struktur, ID node, dan snapshot immutable—berada di `docs/BUSINESS_RULES.md`, `docs/ARCHITECTURE.md`, dan `docs/DATA_SCHEMA.md`. Ringkasan batas: Stack/Queue/Singly Linked List maksimal 12 node; BST maksimal 15 node dengan kedalaman maksimal 5 edge (root depth 0); BST menolak duplikat.

## 9. Kebutuhan Nonfungsional

- Hasil deterministik dan teruji; ID node unik serta deterministik per sesi.
- Arsitektur modular; core bebas dari React/DOM; logic core terpisah dari UI.
- TypeScript strict; validasi input ketat di core.
- Tidak mengirim input atau aktivitas pengguna ke layanan eksternal; tidak ada telemetry.
- Dependency minimum; tidak ada upgrade dependency tanpa alasan dan regression test.
- UI responsif, dapat diakses keyboard, dan status tidak hanya dibedakan dengan warna.
- Dokumentasi build/run/test tersedia di README.

## 10. Pengujian

Prioritaskan test untuk:

- Validasi input: kosong, spasi, desimal, eksponen, `NaN`, di luar rentang, dan normalisasi `-0` ke `0`.
- ID node unik dan deterministik; snapshot immutable.
- Operasi dasar dan edge case Stack, Queue, Linked List, dan BST.
- Underflow Stack/Queue tanpa mutasi; list/tree kosong; duplikat BST; kapasitas dan kedalaman BST.
- Invariant struktur setelah insert/delete, termasuk delete BST dua anak dengan copy-successor atomik.
- State sebelum dan sesudah setiap langkah visualisasi; langkah tidak ditemukan tetap menampilkan proses penelusuran tanpa mengubah state.
- Step maju/mundur, play/pause, "Ulangi langkah", "Kosongkan struktur", dan perpindahan struktur.
- Kesesuaian hasil, penjelasan, highlight, pseudocode, dan Big-O.
- Layout BST tidak overlap untuk pohon skewed maupun seimbang.
- UI empty/error/warning state, aksesibilitas, dan layout responsif.

Gunakan Vitest + React Testing Library untuk pengujian; TypeScript strict untuk tipe data; Vite untuk build; SVG/HTML untuk visualisasi.

## 11. Kriteria Selesai

MVP berjalan end-to-end; kebutuhan inti teruji; error dan warning jelas; tidak ada pelanggaran invariant; README berbahasa Indonesia memuat setup, fitur, contoh penggunaan, screenshot/output, arsitektur, keputusan batas, Big-O, dan batasan MVP.

## 12. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Dokumentasi dan implementasi menyimpang, terutama sisa asumsi fitur lama | `docs/BUSINESS_RULES.md` menjadi sumber aturan operasi; review dokumen di setiap tahap; tidak menambah fitur di luar scope tanpa persetujuan. |
| State visual berbeda dari state internal atau playback memakai state basi | Core menghasilkan snapshot immutable; controller memakai reducer murni; timer hanya mengirim aksi; test sinkronisasi step/play/pause/reset. |
| BST skewed menyebabkan node overlap atau batas kedalaman tidak konsisten | Kunci definisi kedalaman (root depth 0, maks 5 edge); layout in-order di `src/core/layouts/`; test batas dan pohon skewed. |
| Input invalid lolos karena hanya divalidasi di UI | Validasi ketat di core untuk semua operasi; test input ekstrem; tombol disabled bukan satu-satunya lapisan validasi. |
| Scope creep ke backend, database, ekspor, atau struktur data lain | Cantumkan non-goal secara eksplisit; fitur di luar MVP menunggu versi awal selesai, diuji, dan didokumentasikan. |
| Konfigurasi test/tipe tidak sinkron sehingga test RTL gagal typecheck | Setup `@testing-library/jest-dom/vitest`, tipe Vitest global, dan TypeScript strict diverifikasi melalui verifikasi CI (`npm test`, typecheck, dan lint). |

## 13. Pengembangan Berikutnya

Fitur di luar MVP hanya dimulai setelah versi awal selesai, diuji, dan didokumentasikan. Persistence, ekspor/impor, struktur data tambahan, akun, atau backend memerlukan keputusan scope, format data, validasi, dan privasi terlebih dahulu.
