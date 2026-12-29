import type {
  ComplexityInfo,
  OperationName,
  PlaybackStatus,
  StructureType,
} from "../models/types";

/* ------------------------------------------------------------------ */
/* Struktur data                                                      */
/* ------------------------------------------------------------------ */

export interface StructureMeta {
  readonly label: string;
  readonly tagline: string;
  readonly emptyHint: string;
}

export const STRUCTURE_META: Readonly<Record<StructureType, StructureMeta>> = {
  stack: {
    label: "Stack",
    tagline: "LIFO · bottom → top",
    emptyHint:
      "Stack masih kosong. Muat Contoh Data atau jalankan operasi Push untuk menambah node pertama.",
  },
  queue: {
    label: "Queue",
    tagline: "FIFO · front → back",
    emptyHint:
      "Queue masih kosong. Muat Contoh Data atau jalankan operasi Enqueue untuk menambah node pertama.",
  },
  "linked-list": {
    label: "Singly Linked List",
    tagline: "Node berantai · head → tail",
    emptyHint:
      "Singly Linked List masih kosong. Muat Contoh Data atau jalankan Insert Head / Insert Tail untuk menambah node pertama.",
  },
  bst: {
    label: "Binary Search Tree",
    tagline: "Pohon · kiri < node < kanan",
    emptyHint:
      "BST masih kosong. Muat Contoh Data atau jalankan operasi Insert untuk menambah node pertama.",
  },
} as const satisfies Readonly<Record<StructureType, StructureMeta>>;

/* ------------------------------------------------------------------ */
/* Operasi                                                            */
/* ------------------------------------------------------------------ */

export interface OperationMeta {
  readonly label: string;
  readonly hint: string;
}

export const OPERATION_META: Readonly<Record<OperationName, OperationMeta>> = {
  push: {
    label: "Push",
    hint: "Tambahkan nilai ke puncak (top) Stack.",
  },
  pop: {
    label: "Pop",
    hint: "Ambil dan hapus nilai dari puncak (top) Stack.",
  },
  peek: {
    label: "Peek",
    hint: "Lihat nilai puncak (top) Stack tanpa menghapusnya.",
  },
  enqueue: {
    label: "Enqueue",
    hint: "Tambahkan nilai ke belakang (back) Queue.",
  },
  dequeue: {
    label: "Dequeue",
    hint: "Ambil dan hapus nilai dari depan (front) Queue.",
  },
  peekFront: {
    label: "Peek Front",
    hint: "Lihat nilai depan (front) Queue tanpa menghapusnya.",
  },
  insertHead: {
    label: "Insert Head",
    hint: "Tambahkan node baru di awal (head) Singly Linked List.",
  },
  insertTail: {
    label: "Insert Tail",
    hint: "Tambahkan node baru di akhir (tail) Singly Linked List.",
  },
  delete: {
    label: "Delete",
    hint: "Hapus kemunculan pertama node yang nilainya cocok.",
  },
  search: {
    label: "Search",
    hint: "Cari kemunculan pertama nilai dari head atau root.",
  },
  insert: {
    label: "Insert",
    hint: "Tambahkan nilai mengikuti aturan BST; nilai duplikat ditolak.",
  },
  inOrder: {
    label: "In-order",
    hint: "Telusuri subtree kiri → root → subtree kanan.",
  },
  preOrder: {
    label: "Pre-order",
    hint: "Telusuri root → subtree kiri → subtree kanan.",
  },
  postOrder: {
    label: "Post-order",
    hint: "Telusuri subtree kiri → subtree kanan → root.",
  },
} as const satisfies Readonly<Record<OperationName, OperationMeta>>;

/* ------------------------------------------------------------------ */
/* Kompleksitas                                                       */
/* ------------------------------------------------------------------ */

export interface ComplexityRow {
  readonly key: keyof ComplexityInfo;
  readonly label: string;
}

export const COMPLEXITY_ROWS: readonly ComplexityRow[] = [
  { key: "timeBest", label: "Waktu terbaik (Best)" },
  { key: "timeAverage", label: "Waktu rata-rata (Average)" },
  { key: "timeWorst", label: "Waktu terburuk (Worst)" },
  { key: "space", label: "Ruang (Space)" },
];

/* ------------------------------------------------------------------ */
/* Playback                                                           */
/* ------------------------------------------------------------------ */

export const PLAYBACK_STATUS_LABELS: Readonly<
  Record<PlaybackStatus, { readonly label: string; readonly className: string }>
> = {
  idle: {
    label: "Belum ada operasi",
    className: "bg-surface-muted text-ink-muted border-border",
  },
  playing: {
    label: "Sedang diputar",
    className: "bg-info-soft text-info border-info",
  },
  paused: {
    label: "Dijeda",
    className: "bg-warning-soft text-warning border-warning",
  },
  completed: {
    label: "Selesai",
    className: "bg-success-soft text-success border-success",
  },
} as const;
