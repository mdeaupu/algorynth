# AGENTS.md — Algorynth

Instruksi kerja utama bagi AI coding agent untuk pengembangan, implementasi, debugging, review, dan pemeliharaan **Algorynth**, aplikasi edukatif visualisasi struktur data dan algoritma.

## 1. Konteks dan Prioritas Proyek

Algorynth adalah proyek portfolio/MVP pembelajaran yang memvisualisasikan operasi struktur data melalui langkah-langkah interaktif. Target MVP mencakup Stack, Queue, Singly Linked List, dan Binary Search Tree (BST), dengan penjelasan operasi serta kompleksitas Big-O.

- Bangun sesuai ruang lingkup MVP dan dokumentasi proyek.
- Prioritaskan ketepatan algoritma, konsistensi state, kemudahan belajar, dan testability.
- Jangan menambah struktur data, mode pembelajaran, backend, akun, atau persistence tanpa permintaan/persetujuan.
- Jangan melakukan refactor besar atau menambah dependency hanya karena preferensi pribadi.
- Jika dokumentasi bertentangan dengan implementasi atau ada aturan yang belum jelas, audit dan laporkan sebelum mengambil keputusan.

## 2. Dokumentasi yang Wajib Dijadikan Acuan

Baca dokumen relevan sebelum mengubah bagian proyek:

1. `AGENTS.md` — aturan kerja AI agent.
2. `docs/PRD.md` — tujuan, aktor, ruang lingkup, user story, dan acceptance criteria.
3. `docs/BUSINESS_RULES.md` — aturan operasi, validasi, dan invariant struktur data.
4. `docs/ARCHITECTURE.md` — pemisahan UI, state, visualizer, dan logic core.
5. `docs/TECH_STACK.md` — teknologi acuan dan batas dependency.
6. `docs/DESIGN_SYSTEM.md` — prinsip UI, interaksi, visual state, dan aksesibilitas.
7. `docs/DATA_SCHEMA.md` — model internal dan keputusan persistence; bukan database aktif.

Gunakan nama file yang benar-benar tersedia di repository. Jangan menghapus atau mengganti dokumentasi lama tanpa review dan persetujuan.

## 3. Hierarki Sumber Kebenaran

- Permintaan terbaru pemilik proyek menentukan scope pekerjaan.
- Source code, package manifest/lockfile, konfigurasi, dan test menunjukkan kondisi implementasi aktual.
- PRD menjelaskan kebutuhan produk dan scope.
- Business Rules menetapkan aturan operasi dan invariant.
- Architecture menetapkan batas tanggung jawab modul.
- Tech Stack menjadi acuan teknologi; versi aktual mengikuti manifest dan lockfile.
- Design System menjadi acuan konsistensi; token aktual mengikuti kode/config.
- Data Schema menjelaskan model internal, bukan bukti adanya backend atau database.

Jika sumber bertentangan, jangan menebak. Catat perbedaan, dampak, dan opsi keputusan.

## 4. Batasan yang Tidak Boleh Dilanggar Tanpa Persetujuan

AI agent dilarang:

- Mengubah definisi atau perilaku operasi struktur data tanpa memperbarui Business Rules dan test.
- Menampilkan animasi/step yang tidak sesuai dengan operasi algoritma yang benar-benar dijalankan.
- Mengubah kebijakan BST untuk nilai duplikat tanpa keputusan eksplisit.
- Membuat hasil visual berbeda dari state internal atau membiarkan state menjadi korup.
- Menambahkan backend, database, login, analytics, telemetry, atau penyimpanan cloud pada MVP.
- Mengirim input atau aktivitas pengguna ke layanan eksternal.
- Menambah dependency besar, mengganti framework, atau mengubah build/deployment tanpa alasan dan persetujuan.
- Menghapus test atau menonaktifkan validasi untuk membuat implementasi tampak berhasil.
- Membocorkan token, secret, credential, atau data sensitif ke source code/log.
- Melakukan commit, push, reset, rebase, atau operasi Git destruktif tanpa diminta.

Jika perubahan scope diperlukan, jelaskan alasan, manfaat, dampak, alternatif minimal, dan test plan; tunggu persetujuan sebelum menerapkan.

## 5. Workflow Wajib — Audit Before Change

### Sebelum coding

1. Pahami permintaan dan tulis acceptance criteria ringkas.
2. Identifikasi struktur data, operasi, komponen UI, state, dan test yang terdampak.
3. Periksa implementasi serta pola yang sudah digunakan.
4. Reproduksi bug dan telusuri akar masalah.
5. Periksa Business Rules, invariant, edge cases, dan risiko regresi.
6. Untuk perubahan multi-file atau algoritma penting, buat rencana dan minta persetujuan bila scope/keputusan belum jelas.

### Saat coding

1. Terapkan perubahan terkecil yang menyelesaikan masalah.
2. Pisahkan logic struktur data dari komponen visual/UI.
3. Gunakan model state eksplisit; hindari duplikasi sumber state.
4. Validasi input di logic core, bukan hanya di UI.
5. Jaga operasi dan visual step tetap sinkron.
6. Gunakan dependency dan abstraksi yang sudah ada bila memadai.
7. Jangan memperluas MVP tanpa persetujuan.
8. Jika algoritma, kebijakan duplikasi, atau behavior belum terdefinisi, berhenti dan laporkan.

### Setelah coding

1. Periksa diff semua file yang berubah.
2. Jalankan unit test algoritma, test state/step, dan test UI yang relevan serta tersedia.
3. Verifikasi output dan edge cases.
4. Jangan mengklaim test, lint, atau build berhasil jika belum dijalankan.
5. Laporkan perubahan, alasan, test, hasil, dan risiko tersisa.

## 6. Aturan Data dan State

- MVP tidak membutuhkan database; struktur data dan simulasi berjalan di sisi klien.
- State internal algoritma adalah sumber kebenaran; visualisasi merupakan representasi state tersebut.
- Setiap operasi harus menghasilkan state valid atau ditolak tanpa mengubah state.
- Reset harus mengembalikan simulasi ke state awal yang ditentukan.
- Jangan menyimpan input pengguna ke server atau telemetry tanpa keputusan baru.
- Jika persistence kelak ditambahkan, definisikan format, versioning, validasi, dan privasi terlebih dahulu.

## 7. Aturan Bisnis dan Invariant

Jaga aturan berikut:

- Stack mengikuti LIFO; operasi pop/peek pada stack kosong ditangani secara aman.
- Queue mengikuti FIFO; dequeue/peek-front pada queue kosong ditangani secara aman.
- Linked List menjaga hubungan node dan pointer head/tail yang relevan setelah insert/delete.
- BST menjaga nilai subtree kiri lebih kecil dan kanan lebih besar dari node; MVP menolak duplikasi kecuali kebijakan lain disetujui.
- Input invalid tidak boleh mengubah struktur.
- Setiap step visual merepresentasikan satu langkah algoritma yang valid.
- Step, play, pause, dan reset tidak boleh menghasilkan state yang bertentangan.
- Big-O adalah kompleksitas teoretis operasi, bukan hasil benchmark runtime.
- Penjelasan, highlight, pseudocode, dan final state harus merujuk operasi yang sama.

Jangan mengubah aturan untuk mempermudah UI. Jika edge case belum jelas, catat dan minta keputusan.

## 8. Security dan Input Safety

- Validasi input sebelum menjalankan operasi.
- Hindari penggunaan `eval` atau eksekusi input sebagai kode.
- Batasi ukuran input/visualisasi agar tidak menyebabkan freeze atau penggunaan memori berlebihan.
- Jangan memasukkan data pengguna ke log eksternal atau layanan pihak ketiga.
- Pastikan error tidak membocorkan detail environment atau secret.
- Jangan mengandalkan tombol disabled sebagai satu-satunya lapisan validasi.

## 9. UI dan Design System

- Pertahankan bahasa visual, warna, typography, spacing, dan komponen yang terdokumentasi.
- Ambil token aktual dari konfigurasi dan source code; jangan mengarang token baru.
- Visualisasi harus terbaca, memiliki label yang jelas, dan tidak bergantung pada warna saja.
- Sediakan state loading, empty, success, validation, dan error jika relevan.
- Pastikan kontrol step/play/pause/reset mudah dipahami dan dapat diakses.
- Hindari redesign menyeluruh ketika tugas hanya memperbaiki bug atau satu komponen.
- Uji responsivitas dan aksesibilitas pada ukuran layar yang relevan.

## 10. Testing Expectations

Prioritaskan test untuk:

- Operasi dasar dan edge case Stack, Queue, Linked List, dan BST.
- Underflow, list/tree kosong, input invalid, dan duplicate BST value.
- Invariant struktur setelah insert/delete.
- State sebelum dan sesudah setiap langkah visualisasi.
- Step forward/back, play/pause, dan reset.
- Kesesuaian hasil operasi, penjelasan, highlight, dan Big-O.
- Input ekstrem dan batas jumlah elemen.
- UI empty/error state serta responsive layout.

Periksa script aktual sebelum menjalankan test, lint, atau build. Jalankan hanya command yang tersedia di repository.

## 11. Git dan Change Hygiene

- Hormati branch dan workflow Git yang digunakan.
- Jangan commit, push, reset, rebase, force-push, atau checkout branch tanpa diminta.
- Jangan memasukkan `.env`, token, credential, file build, atau data privat ke Git.
- Periksa `git status` dan diff sebelum/sesudah perubahan.
- Jangan menghapus file atau dokumentasi lama tanpa review.

## 12. Definition of Done

Pekerjaan selesai jika acceptance criteria terpenuhi; algoritma dan invariant benar; logic core terpisah dari UI; visual state sinkron; test relevan dijalankan atau keterbatasannya dinyatakan; scope MVP terjaga; diff diperiksa dan bebas secret; dokumentasi diperbarui bila behavior berubah; serta hasil dan risiko tersisa dilaporkan jujur.
