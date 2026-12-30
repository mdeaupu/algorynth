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
  readonly shortLabel: string;
  readonly tagline: string;
  readonly emptyHint: string;
}

export const STRUCTURE_META: Readonly<Record<StructureType, StructureMeta>> = {
  stack: {
    label: "Stack",
    shortLabel: "Stack",
    tagline: "LIFO · dasar → puncak",
    emptyHint: "Muat preset atau jalankan Push.",
  },
  queue: {
    label: "Queue",
    shortLabel: "Queue",
    tagline: "FIFO · depan → belakang",
    emptyHint: "Muat preset atau jalankan Enqueue.",
  },
  "linked-list": {
    label: "Singly Linked List",
    shortLabel: "Linked List",
    tagline: "Node berantai · head → tail",
    emptyHint: "Muat preset atau jalankan Insert Head / Insert Tail.",
  },
  bst: {
    label: "Binary Search Tree",
    shortLabel: "BST",
    tagline: "Pohon · kiri < node < kanan",
    emptyHint: "Muat preset atau jalankan Insert.",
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
    hint: "Tambah nilai ke puncak (top).",
  },
  pop: {
    label: "Pop",
    hint: "Ambil dan hapus nilai puncak (top).",
  },
  peek: {
    label: "Peek",
    hint: "Lihat nilai puncak (top) tanpa menghapus.",
  },
  enqueue: {
    label: "Enqueue",
    hint: "Tambah nilai ke belakang (back).",
  },
  dequeue: {
    label: "Dequeue",
    hint: "Ambil dan hapus nilai depan (front).",
  },
  peekFront: {
    label: "Peek Front",
    hint: "Lihat nilai depan (front) tanpa menghapus.",
  },
  insertHead: {
    label: "Insert Head",
    hint: "Tambah node baru di awal (head).",
  },
  insertTail: {
    label: "Insert Tail",
    hint: "Tambah node baru di akhir (tail).",
  },
  delete: {
    label: "Delete",
    hint: "Hapus kemunculan pertama nilai yang cocok.",
  },
  search: {
    label: "Search",
    hint: "Cari kemunculan pertama dari head atau root.",
  },
  insert: {
    label: "Insert",
    hint: "Tambah nilai mengikuti aturan BST; duplikat ditolak.",
  },
  inOrder: {
    label: "In-order",
    hint: "Telusuri kiri → root → kanan.",
  },
  preOrder: {
    label: "Pre-order",
    hint: "Telusuri root → kiri → kanan.",
  },
  postOrder: {
    label: "Post-order",
    hint: "Telusuri kiri → kanan → root.",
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
  { key: "timeBest", label: "Best" },
  { key: "timeAverage", label: "Avg" },
  { key: "timeWorst", label: "Worst" },
  { key: "space", label: "Space" },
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
