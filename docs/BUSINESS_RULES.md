# Algorynth — Data Structure Visualizer — Business Rules

**Versi:** 1.0.0 | **Platform:** Web | **Bahasa UI:** Indonesia

Dokumen ini adalah sumber kebenaran untuk validasi, batasan, operasi kanonik, semantik error, dan perilaku wajib pada ruang lingkup MVP. Seluruh simulasi berjalan di sisi klien tanpa backend, database, login, atau telemetry.

## Ringkasan Batasan Umum

| Aspek | Aturan |
|---|---|
| Nilai input | Integer `-999` sampai `999`. Validasi ketat di core: trim, tolak kosong/desimal/eksponen/`NaN`/di luar rentang, normalisasi `-0` menjadi `0`. |
| Stack | Maksimal 12 node; nilai duplikat diizinkan; urutan kanonik bottom → top. |
| Queue | Maksimal 12 node; nilai duplikat diizinkan; urutan kanonik front → back. |
| Singly Linked List | Maksimal 12 node; nilai duplikat diizinkan; urutan kanonik head → tail. |
| BST | Maksimal 15 node; kedalaman maksimal 5 edge dengan root depth 0; nilai duplikat ditolak. |
| ID node | Deterministik per sesi: `stack-1`, `queue-1`, `ll-1`, `bst-1`, dan seterusnya. |
| Snapshot | Immutable; setiap langkah memiliki salinan state sendiri dan tidak berbagi referensi mutable dengan langkah lain. |
| Persistensi | Hanya di memori browser selama sesi; refresh halaman dapat menghilangkan state. Tidak ada ekspor/impor file. |

## Operasi Kanonik dan Label UI

Nama operasi berikut adalah identifier kanonik untuk model dan core. Label UI berbahasa Indonesia boleh berbeda dan ditentukan pada tahap UI, tetapi harus memetakan satu-ke-satu ke identifier ini.

| Struktur | Operasi kanonik | Operasi yang membutuhkan nilai |
|---|---|---|
| Stack | `push`, `pop`, `peek` | `push` |
| Queue | `enqueue`, `dequeue`, `peekFront` | `enqueue` |
| Singly Linked List | `insertHead`, `insertTail`, `delete`, `search` | `insertHead`, `insertTail`, `delete`, `search` |
| Binary Search Tree | `insert`, `search`, `delete`, `inOrder`, `preOrder`, `postOrder` | `insert`, `search`, `delete` |

## BR-DSV-01 — Pemilihan struktur data

Pengguna hanya dapat menjalankan operasi yang didukung oleh struktur data yang sedang dipilih. Operasi yang tidak relevan tidak boleh ditampilkan atau dijalankan. Permintaan dengan kombinasi struktur dan operasi yang tidak didukung ditolak dengan `UNSUPPORTED_OPERATION` tanpa mengubah state.

## BR-DSV-02 — Validasi nilai input

1. Semua operasi yang membutuhkan nilai wajib menerima integer pada rentang `-999` sampai `999`, inklusif.
2. Validasi dilakukan ketat di core sebelum operasi dijalankan:
   - lakukan trim pada input teks;
   - tolak input kosong atau hanya spasi;
   - hanya terima bentuk integer desimal biasa, misalnya `-12`, `0`, `999`;
   - tolak desimal (`1.5`), notasi eksponen (`1e2`), `NaN`, `Infinity`, karakter nonangka, dan nilai di luar rentang;
   - normalisasi `-0` menjadi `0`.
3. Nilai yang hilang untuk operasi yang membutuhkan nilai ditolak dengan `INVALID_VALUE`.
4. Validasi tidak boleh hanya bergantung pada tombol disabled atau atribut `min`/`max` pada elemen HTML. Nilai yang tidak valid harus tetap ditolak oleh core walaupun UI keliru mengirimkannya.
5. Input tidak valid ditolak dengan `INVALID_VALUE`, tanpa mengubah state, tanpa membuat run langkah baru, dan dengan pesan yang jelas.

## BR-DSV-03 — Stack

1. Stack mengikuti prinsip **LIFO** (Last In, First Out).
2. `push` menambahkan nilai yang valid ke puncak stack. Jika jumlah node sudah 12, `push` ditolak dengan `CAPACITY_EXCEEDED` tanpa mutasi. Nilai duplikat diizinkan.
3. `pop` menghapus dan mengembalikan nilai pada puncak hanya jika stack tidak kosong. Stack kosong ditolak dengan `EMPTY_STRUCTURE` tanpa mutasi.
4. `peek` mengembalikan nilai pada puncak tanpa menghapusnya. Stack kosong ditolak dengan `EMPTY_STRUCTURE` tanpa mutasi.
5. Urutan node kanonik adalah bottom → top; puncak adalah elemen terakhir.
6. Output sukses: `push` tidak memiliki output nilai; `pop` dan `peek` mengembalikan nilai puncak. `pop` mengubah state, sedangkan `peek` tidak.

## BR-DSV-04 — Queue

1. Queue mengikuti prinsip **FIFO** (First In, First Out).
2. `enqueue` menambahkan nilai yang valid ke belakang queue. Jika jumlah node sudah 12, `enqueue` ditolak dengan `CAPACITY_EXCEEDED` tanpa mutasi. Nilai duplikat diizinkan.
3. `dequeue` menghapus dan mengembalikan nilai pada front hanya jika queue tidak kosong. Queue kosong ditolak dengan `EMPTY_STRUCTURE` tanpa mutasi.
4. `peekFront` mengembalikan nilai pada front tanpa menghapusnya. Queue kosong ditolak dengan `EMPTY_STRUCTURE` tanpa mutasi.
5. Urutan node kanonik adalah front → back; front adalah elemen pertama.
6. Output sukses: `enqueue` tidak memiliki output nilai; `dequeue` dan `peekFront` mengembalikan nilai front. `dequeue` mengubah state, sedangkan `peekFront` tidak.

## BR-DSV-05 — Singly Linked List

1. Operasi kanonik: `insertHead`, `insertTail`, `delete`, `search`. Nilai duplikat diizinkan.
2. `insertHead` menambahkan node baru di head. `insertTail` menambahkan node baru di tail. Jika jumlah node sudah 12, kedua operasi ditolak dengan `CAPACITY_EXCEEDED` tanpa mutasi.
3. Pointer `head`, `tail`, dan `nextId` harus tetap konsisten untuk list kosong, satu node, banyak node, dan setelah penghapusan. Urutan kanonik adalah head → tail.
4. `delete` menghapus kemunculan **pertama** dari head yang nilainya sama dengan input. Node lain dan pointer di sekitarnya harus tetap terhubung dengan benar.
5. `search` memeriksa dari head dan mengembalikan kemunculan **pertama** yang cocok.
6. Operasi pada list kosong harus ditangani dengan aman. Untuk `search`/`delete` pada list kosong atau nilai yang tidak ada, hasilnya `success: false` dengan `errorCode: VALUE_NOT_FOUND`, tetap menyertakan langkah penelusuran yang relevan (termasuk langkah yang menjelaskan list kosong), tidak mengubah state, dan ditampilkan UI sebagai status warning, bukan error fatal.
7. Output sukses: `insertHead` dan `insertTail` tidak memiliki output nilai; `search` mengembalikan nilai yang ditemukan; `delete` mengembalikan nilai yang dihapus.
8. ID node baru memakai prefix `ll-` dengan counter deterministik per sesi. Node yang tersisa mempertahankan ID-nya setelah insert/delete.

## BR-DSV-06 — Binary Search Tree

1. Untuk nilai yang berbeda, setiap node memenuhi aturan BST: seluruh nilai subtree kiri lebih kecil dan seluruh nilai subtree kanan lebih besar dari nilai node. Operasi `insert` dengan nilai yang sudah ada ditolak dengan `DUPLICATE_VALUE` tanpa mutasi.
2. Kapasitas maksimal 15 node. `insert` pada BST yang sudah berisi 15 node ditolak dengan `CAPACITY_EXCEEDED` tanpa mutasi.
3. Kedalaman dihitung dalam edge dengan root berada pada depth `0`. Kedalaman maksimal adalah `5` edge (root depth 0 sampai node depth 5). Jika kapasitas belum penuh tetapi node baru akan berada pada depth lebih dari 5, `insert` ditolak dengan `DEPTH_LIMIT_EXCEEDED` tanpa mutasi. Sebagai contoh, rantai skewed berisi 6 node (depth 0–5) masih valid; node ke-7 yang akan berada di depth 6 ditolak dengan `DEPTH_LIMIT_EXCEEDED` meskipun kapasitas 15 belum tercapai.
4. Urutan pemeriksaan `insert`: validasi nilai, tolak duplikat, tolak kapasitas penuh, lalu tolak pelanggaran batas kedalaman.
5. `search` membandingkan nilai dari root mengikuti aturan BST dan mengembalikan nilai yang ditemukan. Jika tidak ditemukan, hasilnya `success: false`, `errorCode: VALUE_NOT_FOUND`, dengan langkah penelusuran dari root sampai null; state tidak berubah dan UI menampilkannya sebagai warning.
6. `delete` menghapus node dengan nilai target:
   - node daun: node dihapus;
   - node dengan satu anak: anak menggantikan posisi node;
   - node dengan dua anak: gunakan **copy-successor atomik**. In-order successor adalah node dengan nilai terkecil di subtree kanan target. Nilai successor disalin ke node target dan node successor dihapus dalam satu langkah mutasi atomik. ID node target dipertahankan, ID node successor dihapus, dan tidak boleh ada snapshot antara yang berisi nilai duplikat.
   - Jika nilai tidak ditemukan, hasilnya `success: false`, `errorCode: VALUE_NOT_FOUND`, dengan langkah penelusuran; state tidak berubah dan UI menampilkannya sebagai warning.
7. Output sukses: `insert` tidak memiliki output nilai; `search` mengembalikan nilai yang ditemukan; `delete` mengembalikan nilai target yang dihapus sebelum penggantian successor.
8. Traversal `inOrder`, `preOrder`, dan `postOrder` tidak mengubah struktur. Output sukses berupa urutan nilai yang dikunjungi sesuai traversal. `finalNodes` sama dengan state awal.
9. ID node baru memakai prefix `bst-` dengan counter deterministik per sesi. Node yang tidak dihapus mempertahankan ID-nya.

## BR-DSV-07 — Visualisasi langkah

1. Setiap langkah visualisasi merepresentasikan satu pemeriksaan atau perubahan algoritma yang terdefinisi dan benar-benar dijalankan oleh engine. Tidak boleh ada langkah dekoratif yang tidak sesuai algoritma.
2. Langkah pertama (`stepIndex` 0) adalah snapshot state awal operasi sebelum perubahan. Langkah terakhir pada operasi sukses identik dengan `finalNodes`.
3. Snapshot langkah immutable. Perubahan pada operasi atau langkah berikutnya tidak boleh mengubah node, status, atau array pada langkah sebelumnya.
4. Satu sumber status visual ada pada `NodeModel.status` di dalam snapshot langkah. `OperationStep` tidak menyimpan daftar status duplikat seperti `activeNodeIds` atau `highlightValue`, sehingga highlight berdasarkan ID node dan aman untuk nilai duplikat.
5. Status visual dan state struktur internal harus sinkron. Langkah tidak boleh menampilkan state yang melanggar invariant, termasuk snapshot antara dengan nilai duplikat pada delete BST dua anak.
6. `OperationStep` dapat memuat `pseudocodeLine` untuk menandai baris pseudocode/penjelasan yang sesuai dan `outputSoFar` untuk akumulasi hasil traversal. Keduanya harus merujuk operasi yang sama.
7. Untuk `VALUE_NOT_FOUND` pada `search`/`delete` Linked List atau BST, langkah penelusuran tetap dibuat dan ditampilkan, dengan state struktur tidak berubah.
8. Seluruh ID node dalam satu snapshot unik, dan ID tersebut deterministik untuk urutan operasi yang sama dalam satu sesi.

## BR-DSV-08 — Kontrol simulasi, reset, dan perpindahan struktur

1. Maju/mundur langkah, play, pause, "Ulangi langkah", dan "Kosongkan struktur" tidak boleh menghasilkan state yang saling bertentangan. Indeks langkah harus selalu berada pada rentang langkah yang valid.
2. Play menjalankan langkah secara berurutan sampai langkah terakhir, lalu berhenti pada status selesai. Pause menghentikan timer tanpa mengubah indeks langkah. Timer harus dibersihkan saat pause, reset, perpindahan struktur, atau unmount.
3. **"Ulangi langkah"** mengembalikan run aktif ke step 0 dalam keadaan pause. Operasi ini tidak menghapus node, tidak mengubah ID, dan tidak mereset counter ID.
4. **"Kosongkan struktur"** menghapus seluruh node pada struktur aktif, menghentikan playback, dan mereset sesi serta counter ID struktur tersebut. Ini adalah reset sesi, bukan sekadar navigasi langkah.
5. State keempat struktur disimpan terpisah di memori selama sesi browser. Berpindah tab struktur tidak menghapus progres struktur lain dan otomatis mem-pause playback yang sedang berjalan.
6. Operasi baru yang valid dijalankan dari state akhir operasi valid terakhir pada struktur tersebut. Error validasi/aturan tidak membuat run langkah baru dan tidak mengubah state. `VALUE_NOT_FOUND` boleh membuat run penelusuran untuk ditampilkan, tetapi state akhirnya tetap sama dengan state awal.
7. Status playback yang valid: idle (belum ada run), playing, paused, dan completed. Aksi yang tidak relevan harus diabaikan atau ditolak secara aman tanpa merusak state.

## BR-DSV-09 — Kompleksitas

1. Panel Big-O menampilkan kompleksitas **teoretis** yang sesuai dengan struktur dan operasi yang sedang dipilih, bukan klaim waktu eksekusi aktual atau hasil benchmark runtime.
2. Nilai Big-O harus konsisten dengan algoritma yang diimplementasikan dan operasi yang sama yang ditampilkan pada penjelasan dan langkah visual.
3. Contoh acuan: operasi Stack/Queue `O(1)`; `insertHead`/`insertTail` Linked List `O(1)`; `delete`/`search` Linked List `O(n)`; `insert`/`search`/`delete` BST rata-rata `O(log n)` dan terburuk `O(n)`; traversal BST `O(n)`. Detail string kompleksitas final ditetapkan bersama engine dan test.

## BR-DSV-10 — Batas data dan privasi

1. MVP berjalan sepenuhnya di sisi klien. State disimpan di memori browser, bukan database, server, atau layanan pihak ketiga.
2. Tidak ada login, akun, cloud save, analytics, telemetry, atau pengiriman input/aktivitas pengguna ke layanan eksternal.
3. Refresh halaman dapat menghilangkan sesi simulasi. Data hanya berasal dari input pengguna dan contoh data bawaan; tidak ada ekspor/impor file pada MVP.
4. Contoh data yang disediakan harus mematuhi batas nilai, kapasitas, kedalaman, dan kebijakan duplikasi.
5. Jika persistensi ditambahkan kelak, format, versioning, validasi, dan aturan privasi harus didefinisikan terlebih dahulu.

## BR-DSV-11 — Penanganan kesalahan

1. Core mengembalikan `OperationResult` dengan `success: false` dan `errorCode` yang termasuk dalam union tertutup berikut:
   - `INVALID_VALUE` — nilai tidak ada, bukan integer, atau di luar rentang;
   - `UNSUPPORTED_OPERATION` — operasi tidak didukung struktur;
   - `EMPTY_STRUCTURE` — underflow `pop`/`peek` Stack atau `dequeue`/`peekFront` Queue;
   - `DUPLICATE_VALUE` — `insert` BST dengan nilai yang sudah ada;
   - `CAPACITY_EXCEEDED` — batas node struktur tercapai;
   - `DEPTH_LIMIT_EXCEEDED` — node BST baru akan berada di depth lebih dari 5;
   - `VALUE_NOT_FOUND` — `search`/`delete` Linked List atau BST tidak menemukan nilai.
2. Error validasi/aturan (`INVALID_VALUE`, `UNSUPPORTED_OPERATION`, `EMPTY_STRUCTURE`, `DUPLICATE_VALUE`, `CAPACITY_EXCEEDED`, `DEPTH_LIMIT_EXCEEDED`) ditolak tanpa mengubah state, tanpa membuat run langkah baru, dan dengan pesan yang dapat dipahami.
3. `VALUE_NOT_FOUND` adalah hasil pencarian yang tidak berhasil, bukan error fatal: `success: false`, `errorCode: VALUE_NOT_FOUND`, tetap menghasilkan steps penelusuran, tidak mengubah state, dan UI menampilkannya sebagai status warning.
4. Aplikasi tidak boleh crash, membocorkan detail environment/secret, atau menampilkan state yang korup. Pesan error harus memberi arahan, bukan hanya kode internal.
5. Tombol disabled bukan satu-satunya lapisan validasi; core tetap memvalidasi setiap permintaan.

## BR-DSV-12 — Konsistensi pembelajaran

Deskripsi operasi, pseudocode/penjelasan, highlight visual, output, dan hasil akhir harus mengacu pada algoritma yang sama. Tidak boleh ada langkah yang menampilkan pemeriksaan atau perubahan yang tidak dilakukan oleh engine. Label UI berbahasa Indonesia, sedangkan identifier operasi kanonik tetap dipakai di model dan core.
