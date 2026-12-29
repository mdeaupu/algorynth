import type { NodeModel, StructureType } from "../models/types";

/**
 * Contoh preset bawaan untuk setiap struktur data MVP.
 *
 * Setiap preset memiliki `id` deterministik, `label` yang ditampilkan ke
 * pengguna, node awal yang valid, dan `nextIdCounter` yang valid (lebih besar
 * dari semua angka sufiks ID node yang digunakan, sehingga node berikutnya
 * tidak bentrok dengan ID yang ada). ID node mengikuti pola deterministik per
 * struktur (`stack-1`, `queue-1`, `ll-1`, `bst-1`, dan seterusnya) sesuai
 * docs/DATA_SCHEMA.md dan docs/BUSINESS_RULES.md.
 */

export interface Preset {
  readonly id: string;
  readonly structure: StructureType;
  readonly label: string;
  readonly nodes: readonly NodeModel[];
  readonly nextIdCounter: number;
}

const stackStandardNodes: readonly NodeModel[] = [
  { id: "stack-1", value: 10, status: "default" },
  { id: "stack-2", value: 24, status: "default" },
  { id: "stack-3", value: 7, status: "default" },
  { id: "stack-4", value: 35, status: "default" },
];

const stackNearlyFullNodes: readonly NodeModel[] = [
  { id: "stack-1", value: 10, status: "default" },
  { id: "stack-2", value: 24, status: "default" },
  { id: "stack-3", value: 7, status: "default" },
  { id: "stack-4", value: 35, status: "default" },
  { id: "stack-5", value: 12, status: "default" },
  { id: "stack-6", value: 19, status: "default" },
  { id: "stack-7", value: 31, status: "default" },
  { id: "stack-8", value: 4, status: "default" },
  { id: "stack-9", value: 28, status: "default" },
  { id: "stack-10", value: 40, status: "default" },
  { id: "stack-11", value: 5, status: "default" },
];

const queueStandardNodes: readonly NodeModel[] = [
  { id: "queue-1", value: 8, status: "default" },
  { id: "queue-2", value: 15, status: "default" },
  { id: "queue-3", value: 22, status: "default" },
  { id: "queue-4", value: 6, status: "default" },
];

const queueNearlyFullNodes: readonly NodeModel[] = [
  { id: "queue-1", value: 8, status: "default" },
  { id: "queue-2", value: 15, status: "default" },
  { id: "queue-3", value: 22, status: "default" },
  { id: "queue-4", value: 6, status: "default" },
  { id: "queue-5", value: 11, status: "default" },
  { id: "queue-6", value: 30, status: "default" },
  { id: "queue-7", value: 7, status: "default" },
  { id: "queue-8", value: 19, status: "default" },
  { id: "queue-9", value: 44, status: "default" },
  { id: "queue-10", value: 2, status: "default" },
  { id: "queue-11", value: 33, status: "default" },
];

const linkedListStandardNodes: readonly NodeModel[] = [
  { id: "ll-1", value: 12, status: "default", nextId: "ll-2" },
  { id: "ll-2", value: 7, status: "default", nextId: "ll-3" },
  { id: "ll-3", value: 25, status: "default", nextId: "ll-4" },
  { id: "ll-4", value: 3, status: "default", nextId: null },
];

const linkedListDuplicateNodes: readonly NodeModel[] = [
  { id: "ll-1", value: 12, status: "default", nextId: "ll-2" },
  { id: "ll-2", value: 7, status: "default", nextId: "ll-3" },
  { id: "ll-3", value: 12, status: "default", nextId: "ll-4" },
  { id: "ll-4", value: 25, status: "default", nextId: "ll-5" },
  { id: "ll-5", value: 7, status: "default", nextId: null },
];

const bstBalancedNodes: readonly NodeModel[] = [
  { id: "bst-1", value: 50, status: "default", leftId: "bst-2", rightId: "bst-3" },
  { id: "bst-2", value: 25, status: "default", leftId: "bst-4", rightId: "bst-5" },
  { id: "bst-3", value: 75, status: "default", leftId: "bst-6", rightId: "bst-7" },
  { id: "bst-4", value: 12, status: "default", leftId: null, rightId: null },
  { id: "bst-5", value: 37, status: "default", leftId: null, rightId: null },
  { id: "bst-6", value: 62, status: "default", leftId: null, rightId: null },
  { id: "bst-7", value: 87, status: "default", leftId: null, rightId: null },
];

const bstTwoChildrenNodes: readonly NodeModel[] = [
  { id: "bst-1", value: 50, status: "default", leftId: "bst-2", rightId: "bst-3" },
  { id: "bst-2", value: 30, status: "default", leftId: "bst-4", rightId: null },
  { id: "bst-3", value: 70, status: "default", leftId: "bst-5", rightId: "bst-6" },
  { id: "bst-4", value: 20, status: "default", leftId: null, rightId: null },
  { id: "bst-5", value: 60, status: "default", leftId: null, rightId: null },
  { id: "bst-6", value: 80, status: "default", leftId: null, rightId: null },
];

const bstSkewedNodes: readonly NodeModel[] = [
  { id: "bst-1", value: 10, status: "default", leftId: null, rightId: "bst-2" },
  { id: "bst-2", value: 20, status: "default", leftId: null, rightId: "bst-3" },
  { id: "bst-3", value: 30, status: "default", leftId: null, rightId: "bst-4" },
  { id: "bst-4", value: 40, status: "default", leftId: null, rightId: "bst-5" },
  { id: "bst-5", value: 50, status: "default", leftId: null, rightId: "bst-6" },
  { id: "bst-6", value: 60, status: "default", leftId: null, rightId: null },
];

export const PRESETS: Readonly<Record<StructureType, readonly Preset[]>> = {
  stack: [
    {
      structure: "stack",
      id: "stack-standard",
      label: "Contoh Standar",
      nodes: stackStandardNodes,
      nextIdCounter: 5,
    },
    {
      structure: "stack",
      id: "stack-nearly-full",
      label: "Hampir Penuh (11/12)",
      nodes: stackNearlyFullNodes,
      nextIdCounter: 12,
    },
  ],
  queue: [
    {
      structure: "queue",
      id: "queue-standard",
      label: "Contoh Standar",
      nodes: queueStandardNodes,
      nextIdCounter: 5,
    },
    {
      structure: "queue",
      id: "queue-nearly-full",
      label: "Hampir Penuh (11/12)",
      nodes: queueNearlyFullNodes,
      nextIdCounter: 12,
    },
  ],
  "linked-list": [
    {
      structure: "linked-list",
      id: "linked-list-standard",
      label: "Contoh Standar",
      nodes: linkedListStandardNodes,
      nextIdCounter: 5,
    },
    {
      structure: "linked-list",
      id: "linked-list-duplicates",
      label: "Ada Nilai Duplikat",
      nodes: linkedListDuplicateNodes,
      nextIdCounter: 6,
    },
  ],
  bst: [
    {
      structure: "bst",
      id: "bst-balanced",
      label: "Seimbang (Balanced)",
      nodes: bstBalancedNodes,
      nextIdCounter: 8,
    },
    {
      structure: "bst",
      id: "bst-two-children",
      label: "Siap Hapus 2 Anak",
      nodes: bstTwoChildrenNodes,
      nextIdCounter: 7,
    },
    {
      structure: "bst",
      id: "bst-skewed-depth",
      label: "Rantai Miring (Skewed / Uji Depth)",
      nodes: bstSkewedNodes,
      nextIdCounter: 7,
    },
  ],
} as const satisfies Readonly<Record<StructureType, readonly Preset[]>>;

export function loadSamplePresets(
  structure: StructureType,
): readonly Preset[] {
  const presets = PRESETS[structure];
  if (presets === undefined) {
    throw new Error(`Preset tidak tersedia untuk struktur: ${structure}`);
  }
  return presets;
}

/**
 * Kompatibel dengan pemanggilan lama: mengembalikan preset pertama (default)
 * untuk struktur tersebut.
 */
export function loadSamplePreset(structure: StructureType): Preset {
  return loadSamplePresets(structure)[0];
}
