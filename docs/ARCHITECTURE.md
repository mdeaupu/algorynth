# Algorynth - Architecture

**Versi:** 1.0.0 | **Gaya:** Modular sesuai scope MVP | **Platform:** Web client-side

## 1. Tujuan

Algorynth memvisualisasikan operasi struktur data langkah demi langkah. Arsitektur memisahkan antarmuka React, controller/playback, validasi, logika inti (engine), model hasil, layout geometri, dan panel penjelasan agar setiap lapisan mudah diuji. Logic core tidak boleh bergantung pada React atau DOM.

## 2. Komponen dan Alur

```mermaid
flowchart TD
    U[Pengguna] --> UI[Antarmuka web React<br/>src/components]
    UI --> C[Operation Controller<br/>src/controller]
    C --> V[Validator<br/>src/core/validators]
    V --> E[Structure Engine<br/>src/core/engines]
    E --> R[OperationResult<br/>OperationStep + finalNodes]
    R --> C
    C --> H[State/History Playback<br/>reducer + useSimulation]
    H --> L[Layout Core<br/>src/core/layouts/]
    L --> VIS[SVG/HTML Visualizer<br/>src/components/visualizer]
    H --> EXP[Explanation, Pseudocode, Big-O<br/>src/components/explanation]
    VIS --> U
    EXP --> U
```

Alur utama: pengguna memilih struktur dan operasi → controller meminta validator memeriksa input/permintaan → engine menjalankan algoritma dan mengembalikan `OperationResult` berisi langkah immutable dan state akhir → playback menyimpan run serta menurunkan `VisualizationState` → visualizer memakai layout murni untuk menggambar node/edge, sedangkan panel penjelasan menampilkan deskripsi, pseudocode, output, dan Big-O.

## 3. Model Internal

Tidak ada database. State disimpan di memori browser. Tujuh model internal kanonik:

1. `StructureType`
2. `OperationRequest`
3. `OperationResult`
4. `OperationStep`
5. `NodeModel`
6. `VisualizationState`
7. `ComplexityInfo`

Detail field, relasi, ID deterministik, dan aturan snapshot ada di `docs/DATA_SCHEMA.md`. `VisualizationState` adalah model turunan untuk tampilan, bukan state yang disimpan ganda di samping history playback. Satu sumber status visual ada pada `NodeModel.status` di setiap snapshot langkah.

## 4. Batas Modul

| Modul | Tanggung jawab | Batasan |
|---|---|---|
| `src/models/` | Definisi tipe tujuh model dan union pendukung (`OperationName`, `ErrorCode`, `PlaybackStatus`, `OperationOutput`). | Hanya tipe; tidak mengimpor React/DOM atau modul lain yang bergantung pada runtime. |
| `src/core/validators/` | Parsing nilai ketat, validasi rentang `-999…999`, kompatibilitas struktur-operasi, kapasitas, duplikasi, dan kedalaman. | Murni TypeScript; tanpa React/DOM; menjadi lapisan validasi utama, bukan UI. |
| `src/core/engines/` | Implementasi Stack, Queue, Singly Linked List, BST, operasi kanonik, ID deterministik, dan pembentukan langkah. | Murni TypeScript; tanpa React/DOM; tidak melakukan I/O; output selalu `OperationResult` yang konsisten. |
| `src/core/layouts/` | Perhitungan koordinat dan `viewBox` murni untuk visualisasi, termasuk layout BST in-order (`src/core/layouts/bstLayout.ts`). | Murni TypeScript; tanpa React/DOM; tidak mengubah state struktur. |
| `src/controller/` | Reducer playback, aksi, selector `VisualizationState`, pengelolaan sesi per struktur, serta hook tipis `useSimulation` untuk timer React. | Logika reducer dapat diuji tanpa React; timer hanya mengirim aksi dan dibersihkan saat pause/reset/unmount. |
| `src/components/` | Struktur visual React: kontrol, visualizer SVG/HTML, penjelasan, pseudocode, Big-O, error/warning. | Presentasional; tidak menduplikasi aturan bisnis; validasi tetap di core. |
| `src/test/` dan `__tests__/` | Setup Vitest/RTL, unit test core, test reducer, test komponen, dan test integrasi alur utama. | Tidak menonaktifkan validasi untuk membuat test lulus. |

Core (`src/core/`) dan model (`src/models/`) tidak boleh mengimpor React atau DOM API. Aturan batas ini ditegakkan melalui konfigurasi ESLint (`no-restricted-imports` dan `no-restricted-globals`).

## 5. Layout BST

Modul layout BST ditempatkan di `src/core/layouts/` dan tidak bergantung pada React/DOM. Pendekatan yang dipakai:

- Koordinat X ditentukan dari **rank in-order** node, sehingga setiap node memperoleh X unik dan tidak overlap walaupun pohon sangat skewed.
- Koordinat Y ditentukan dari **depth** node (root depth 0).
- Jarak horizontal/vertikal dan radius node dipilih agar node tidak bersinggungan; `viewBox` dihitung dari batas node dan padding.
- Layout harus aman untuk BST maksimal 15 node dan kedalaman maksimal 5 edge; untuk layar sempit gunakan area scroll horizontal daripada mengecilkan label hingga tidak terbaca.
- Layout tidak mengubah `NodeModel`; ia hanya memetakan ID node ke posisi dan daftar edge berdasarkan `leftId`/`rightId`.

## 6. Playback dan State per Struktur

- Controller menyimpan sesi terpisah untuk Stack, Queue, Singly Linked List, dan BST selama sesi browser. Berpindah struktur tidak menghapus progres dan otomatis mem-pause playback struktur sebelumnya.
- Setiap sesi menyimpan state akhir yang sudah diterima dan run aktif (langkah, indeks, status playback, state akhir). Node yang ditampilkan adalah snapshot langkah aktif; jika tidak ada run, gunakan state akhir.
- Aksi playback: maju, mundur, play, pause, "Ulangi langkah" (step 0, pause), dan "Kosongkan struktur" (hapus node dan reset sesi/counter ID).
- Operasi baru yang valid menggunakan state akhir operasi valid terakhir. Error validasi/aturan tidak membuat run baru dan tidak mengubah state. `VALUE_NOT_FOUND` dapat membuat run penelusuran untuk ditampilkan tanpa mengubah state.
- Timer play dijalankan di hook React dengan `useEffect`; callback timer hanya mengirim aksi ke reducer sehingga tidak bergantung pada closure `stepIndex` yang basi.

## 7. Keputusan Arsitektur

- Tidak menambah backend, database, login, penyimpanan cloud, analytics, telemetry, atau ekspor/impor file pada MVP.
- Core tidak bergantung pada React/DOM. Output visual dibentuk dari model hasil yang sama dengan state internal.
- Nilai dan aturan validasi diperiksa di core; UI hanya menampilkan feedback.
- ID node unik dan deterministik per sesi (`stack-1`, `queue-1`, `ll-1`, `bst-1`); snapshot langkah immutable.
- Big-O yang ditampilkan adalah kompleksitas teoretis, bukan hasil benchmark runtime.
- Bahasa UI dan README adalah Indonesia; `<html lang="id">`.

## 8. Risiko Arsitektur dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Core diam-diam mengimpor React/DOM | Pisahkan modul sesuai tabel batas; aturan ESLint `no-restricted-imports` dan `no-restricted-globals`; unit test core berjalan di lingkungan non-DOM bila memungkinkan. |
| Visual tidak sinkron dengan state internal | Engine menghasilkan snapshot immutable; visualizer hanya membaca `VisualizationState` turunan; test membandingkan langkah terakhir dengan `finalNodes`. |
| Stale closure pada play/pause | Reducer murni menjadi satu-satunya pemilik transisi; timer mengirim aksi; test dengan fake timer. |
| Node BST overlap pada pohon skewed | Layout in-order dengan X unik dan test properti jarak minimum; batas kedalaman 5 edge. |
| Playback satu struktur mengganggu struktur lain | Sesi per struktur terpisah; perpindahan struktur mem-pause playback aktif. |
