# Algorynth — Data Structure Visualizer — Rancangan Data / Schema

**Versi:** 1.0.0 | **Database:** Tidak digunakan pada MVP | **Penyimpanan:** Memori browser

## 1. Keputusan

MVP memproses seluruh data di memori browser. Tidak ada database, backend, login, atau file/JSON import/export. Data hanya berasal dari input pengguna, contoh data bawaan, atau hasil operasi sebelumnya, dan hilang saat halaman di-refresh.

## 2. Prinsip

- Model internal eksplisit dan konsisten dengan tujuh model kanonik.
- Satu sumber kebenaran: state engine adalah sumber utama; visualisasi adalah representasi turunan.
- Validasi sebelum proses; error validasi/aturan tidak mengubah state.
- Snapshot langkah immutable; ID node unik dan deterministik per sesi.
- Tidak menyimpan data personal atau mengirim data ke server/layanan eksternal.

## 3. Tujuh Model Data Internal

Seluruh model didefinisikan sebagai tipe TypeScript (tanpa enum runtime) di `src/models/`. Tipe pendukung seperti `OperationName`, `ErrorCode`, `NodeStatus`, `OperationOutput`, dan `PlaybackStatus` melengkapi kontrak tanpa menambah model domain baru.

| Model | Field utama | Keterangan |
|---|---|---|
| `StructureType` | `"stack" \| "queue" \| "linked-list" \| "bst"` | Identitas struktur data. |
| `OperationRequest` | `structure`, `operation: OperationName`, `value?: number` | Permintaan operasi yang sudah diparsing; kombinasi struktur-operasi dan kebutuhan nilai divalidasi di core. |
| `OperationResult` | `success`, `structure`, `operation`, `errorCode?`, `message`, `output`, `steps`, `finalNodes`, `complexity` | Hasil lengkap satu operasi. `errorCode` hanya ada saat gagal. |
| `OperationStep` | `stepIndex`, `description`, `pseudocodeLine?`, `nodes`, `outputSoFar?` | Satu snapshot langkah; `stepIndex` 0-based. |
| `NodeModel` | `id`, `value`, `status`, `nextId?`, `leftId?`, `rightId?` | Node dengan satu status visual; `nextId` untuk Linked List, `leftId`/`rightId` untuk BST. |
| `VisualizationState` | `structure`, `nodes`, `stepIndex`, `stepCount`, `playback`, `description`, `output`, `complexity` | Model tampilan turunan yang dibentuk controller; tidak disimpan ganda sebagai sumber state. |
| `ComplexityInfo` | `operation`, `timeBest`, `timeAverage`, `timeWorst`, `space` | Kompleksitas teoretis untuk operasi aktif, bukan benchmark runtime. |

### Tipe Pendukung

- `OperationName`: `"push" | "pop" | "peek" | "enqueue" | "dequeue" | "peekFront" | "insertHead" | "insertTail" | "delete" | "search" | "insert" | "inOrder" | "preOrder" | "postOrder"`.
- `ErrorCode`: `"INVALID_VALUE" | "UNSUPPORTED_OPERATION" | "EMPTY_STRUCTURE" | "DUPLICATE_VALUE" | "CAPACITY_EXCEEDED" | "DEPTH_LIMIT_EXCEEDED" | "VALUE_NOT_FOUND"`.
- `NodeStatus`: `"default" | "active" | "highlight" | "found" | "error"`.
- `OperationOutput`: `{ kind: "none" } | { kind: "value"; value: number } | { kind: "values"; values: readonly number[] }`.
- `PlaybackStatus`: `"idle" | "playing" | "paused" | "completed"`.

## 4. Hubungan Model

```mermaid
flowchart LR
    ST[StructureType] --> OR[OperationRequest]
    OR --> RES[OperationResult]
    RES --> CI[ComplexityInfo]
    RES -->|berisi banyak| OS[OperationStep]
    RES -->|finalNodes| NM[NodeModel]
    OS -->|snapshot nodes| NM
    RES --> VS[VisualizationState]
    OS -->|langkah aktif| VS
    NM -->|ditampilkan| VS
```

Diagram ini konseptual, bukan ERD database. `VisualizationState` diturunkan oleh controller dari langkah aktif atau state akhir; `OperationStep.nodes` dan `OperationResult.finalNodes` adalah snapshot node yang berbeda walaupun ID-nya dapat sama.

## 5. Kontrak Perilaku Model

### OperationRequest dan OperationResult

- `OperationRequest` memakai nama operasi kanonik. Label UI berbahasa Indonesia dipetakan terpisah dan tidak disimpan sebagai identifier.
- `OperationResult` membedakan sukses dan gagal. Saat sukses, `errorCode` tidak ada dan `output` berisi hasil operasi (jika ada). Saat gagal, `errorCode` wajib ada dan `output` bertipe `none`.
- Operasi sukses memiliki `steps[0]` sebagai state awal operasi dan langkah terakhir yang identik dengan `finalNodes`.
- Error validasi/aturan (`INVALID_VALUE`, `UNSUPPORTED_OPERATION`, `EMPTY_STRUCTURE`, `DUPLICATE_VALUE`, `CAPACITY_EXCEEDED`, `DEPTH_LIMIT_EXCEEDED`) tidak mengubah state dan tidak membuat run langkah baru.
- `VALUE_NOT_FOUND` pada `search`/`delete` Linked List atau BST menghasilkan `success: false`, `errorCode: "VALUE_NOT_FOUND"`, `steps` penelusuran yang dapat ditampilkan, dan `finalNodes` yang sama dengan state awal. Hasil ini ditampilkan sebagai warning.
- `OperationResult` tidak menyimpan data sesi lain; state per struktur dikelola controller.

### NodeModel, ID, dan Snapshot

- ID node bertipe string dengan prefix deterministik per sesi: `stack-1`, `queue-1`, `ll-1`, `bst-1`, dan seterusnya.
- Counter ID dimiliki masing-masing sesi struktur. ID baru dibuat hanya saat node ditambahkan, tidak pernah dipakai ulang setelah penghapusan, dan tidak berubah karena navigasi playback.
- "Kosongkan struktur" menghapus node dan mereset sesi/counter ID struktur tersebut. Berpindah tab struktur tidak mereset counter atau ID.
- ID tidak diturunkan dari nilai node, sehingga nilai duplikat pada Stack/Queue/Linked List tidak menghasilkan ID ganda.
- `NodeModel.status` adalah satu-satunya sumber status visual dalam snapshot; `OperationStep` tidak memiliki `activeNodeIds` atau `highlightValue` yang menduplikasi status.
- Snapshot langkah bersifat immutable: tipe memakai `readonly`, dan implementasi membuat salinan baru untuk setiap snapshot tanpa berbagi referensi node/array mutable antar-langkah.
- Pada BST delete dua anak dengan copy-successor atomik, ID node target dipertahankan, ID node successor dihapus, dan tidak ada snapshot antara yang memuat nilai duplikat.
- Urutan node kanonik: Stack bottom → top, Queue front → back, Linked List head → tail. Untuk BST, bentuk pohon dibaca dari relasi `leftId`/`rightId`, bukan dari urutan array.

### VisualizationState

- `nodes` adalah snapshot yang sedang ditampilkan (langkah aktif jika ada run, atau state akhir jika tidak ada run).
- `stepIndex` dan `stepCount` diturunkan dari run aktif; `playback` memakai `PlaybackStatus`.
- `description`, `output`, dan `complexity` mengikuti operasi dan langkah yang sedang ditampilkan.
- `VisualizationState` tidak boleh menjadi sumber kebenaran alternatif untuk struktur; ia hanya hasil turunan (selector) dari state controller dan `OperationResult`.

### ComplexityInfo

- Berisi kompleksitas teoretis untuk operasi yang sama dengan `OperationResult.operation`.
- Nilai `timeBest`, `timeAverage`, `timeWorst`, dan `space` adalah string Big-O yang konsisten dengan algoritma; bukan hasil pengukuran runtime.

## 6. Aturan Integritas dan Validasi

- Nilai input integer `-999…999`, divalidasi ketat di core (trim, tolak kosong/desimal/eksponen/`NaN`/di luar rentang, normalisasi `-0` ke `0`).
- Stack, Queue, Singly Linked List: maksimal 12 node; duplikat diizinkan.
- BST: maksimal 15 node; kedalaman maksimal 5 edge dengan root depth 0; duplikat ditolak.
- Operasi Stack/Queue pada struktur kosong ditangani dengan `EMPTY_STRUCTURE`; Linked List/BST yang tidak menemukan nilai mengembalikan `VALUE_NOT_FOUND` dengan langkah penelusuran dan tanpa mutasi.
- Invariant BST: subtree kiri < node < subtree kanan untuk nilai berbeda; delete dua anak memakai in-order successor secara atomik.
- Setiap operasi menghasilkan state valid atau ditolak tanpa mengubah state.
- Snapshot dan ID harus konsisten untuk urutan operasi yang sama dalam satu sesi.

## 7. Penyimpanan dan Privasi

- Tidak ada database, migration, akun, cloud save, atau backup pada MVP.
- State keempat struktur disimpan terpisah di memori browser selama sesi; refresh halaman dapat menghilangkannya.
- Tidak ada ekspor/impor file, analytics, telemetry, atau pengiriman data ke layanan eksternal.
- Jika persistensi ditambahkan kelak, format, versioning, validasi, dan aturan privasi harus didefinisikan terlebih dahulu.

## 8. Pengembangan Berikutnya

File/JSON atau database hanya dipertimbangkan jika kebutuhan produk membenarkannya; jangan menambahkan database atau persistence hanya untuk membuat arsitektur tampak kompleks.
