import type { NodeModel, StructureType } from "../models/types";

/**
 * Data contoh bawaan (preset) yang valid untuk setiap struktur data MVP.
 * Data bersifat murni, tanpa dependensi React/DOM, dan mematuhi batas nilai,
 * kapasitas, kedalaman, serta kebijakan duplikasi yang tercantum di
 * docs/BUSINESS_RULES.md dan docs/DATA_SCHEMA.md.
 *
 * ID node bersifat deterministik per sesi (`stack-1`, `queue-1`, `ll-1`,
 * `bst-1`, dan seterusnya) dengan `nextIdCounter` yang sesuai agar operasi
 * berikutnya menghasilkan ID yang tidak bentrok.
 */

export interface Preset {
  readonly structure: StructureType;
  readonly label: string;
  readonly nodes: readonly NodeModel[];
  readonly nextIdCounter: number;
}

const stackNodes: readonly NodeModel[] = [
  { id: "stack-1", value: 10, status: "default" },
  { id: "stack-2", value: 24, status: "default" },
  { id: "stack-3", value: 7, status: "default" },
  { id: "stack-4", value: 35, status: "default" },
];

const queueNodes: readonly NodeModel[] = [
  { id: "queue-1", value: 8, status: "default" },
  { id: "queue-2", value: 15, status: "default" },
  { id: "queue-3", value: 22, status: "default" },
  { id: "queue-4", value: 6, status: "default" },
];

const linkedListNodes: readonly NodeModel[] = [
  { id: "ll-1", value: 12, status: "default", nextId: "ll-2" },
  { id: "ll-2", value: 7, status: "default", nextId: "ll-3" },
  { id: "ll-3", value: 25, status: "default", nextId: "ll-4" },
  { id: "ll-4", value: 3, status: "default", nextId: null },
];

// Urutan pemasangan: 50 → 25 → 75 → 12 → 37 → 62 → 87.
// Pohon seimbang kedalaman 2 edge (root depth 0), 7 node, kapasitas 15,
// serta dalam batas kedalaman maksimal 5 edge.
const bstNodes: readonly NodeModel[] = [
  { id: "bst-1", value: 50, status: "default", leftId: "bst-2", rightId: "bst-3" },
  { id: "bst-2", value: 25, status: "default", leftId: "bst-4", rightId: "bst-5" },
  { id: "bst-3", value: 75, status: "default", leftId: "bst-6", rightId: "bst-7" },
  { id: "bst-4", value: 12, status: "default", leftId: null, rightId: null },
  { id: "bst-5", value: 37, status: "default", leftId: null, rightId: null },
  { id: "bst-6", value: 62, status: "default", leftId: null, rightId: null },
  { id: "bst-7", value: 87, status: "default", leftId: null, rightId: null },
];

export const PRESETS: Readonly<Record<StructureType, Preset>> = {
  stack: {
    structure: "stack",
    label: "Contoh Stack (4 node)",
    nodes: stackNodes,
    nextIdCounter: 5,
  },
  queue: {
    structure: "queue",
    label: "Contoh Queue (4 node)",
    nodes: queueNodes,
    nextIdCounter: 5,
  },
  "linked-list": {
    structure: "linked-list",
    label: "Contoh Singly Linked List (4 node)",
    nodes: linkedListNodes,
    nextIdCounter: 5,
  },
  bst: {
    structure: "bst",
    label: "Contoh BST Seimbang (7 node)",
    nodes: bstNodes,
    nextIdCounter: 8,
  },
} as const satisfies Readonly<Record<StructureType, Preset>>;

/**
 * Mengembalikan preset untuk struktur data tertentu. Tidak memutuskan
 * bagaimana preset dimuat; pemanggil (controller) yang menangani pengaturan
 * ulang sesi serta counter ID.
 */
export function loadSamplePreset(structure: StructureType): Preset {
  const preset = PRESETS[structure];
  if (preset === undefined) {
    throw new Error(`Preset tidak tersedia untuk struktur: ${structure}`);
  }
  return preset;
}
