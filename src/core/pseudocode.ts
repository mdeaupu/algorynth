import type { OperationName, StructureType } from "../models/types";

/**
 * Pemetaan pseudocode ringkas (bahasa Indonesia) untuk setiap kombinasi
 * `StructureType` + `OperationName` yang didukung MVP.
 *
 * Nomor baris yang dipakai `OperationStep.pseudocodeLine` bersifat 1-based
 * dan merujuk ke elemen array baris di bawah ini. Baris juga menjadi referensi
 * panel penjelasan, sehingga urutannya harus konsisten dengan langkah yang
 * benar-benar dihasilkan engine (`src/core/engines/*`).
 */
export const PSEUDOCODE: Readonly<
  Record<
    StructureType,
    Readonly<Partial<Record<OperationName, readonly string[]>>>
  >
> = {
  stack: {
    push: [
      "push(value): state awal stack (bottom → top).",
      "tambahkan node baru ke puncak (top) stack.",
    ],
    pop: [
      "pop(): state awal stack (bottom → top).",
      "tandai node puncak (top) sebagai 'highlight'.",
      "hapus node puncak dan kembalikan nilainya.",
    ],
    peek: [
      "peek(): state awal stack (bottom → top).",
      "tandai node puncak (top) sebagai 'highlight'.",
      "tandai node puncak sebagai 'found'; nilai dikembalikan tanpa mengubah stack.",
    ],
  },
  queue: {
    enqueue: [
      "enqueue(value): state awal queue (front → back).",
      "tambahkan node baru di belakang queue (back).",
    ],
    dequeue: [
      "dequeue(): state awal queue (front → back).",
      "tandai node antrian terdepan (front) sebagai 'highlight'.",
      "hapus node front dan kembalikan nilainya.",
    ],
    peekFront: [
      "peekFront(): state awal queue (front → back).",
      "tandai node front queue sebagai 'highlight'.",
      "tandai node front sebagai 'found'; nilai dikembalikan tanpa mengubah queue.",
    ],
  },
  "linked-list": {
    insertHead: [
      "insertHead(value): state awal singly linked list (head → tail).",
      "tambahkan node baru di head dan perbarui pointer nextId.",
    ],
    insertTail: [
      "insertTail(value): state awal singly linked list (head → tail).",
      "tambahkan node baru di tail dan perbarui pointer nextId tail.",
    ],
    delete: [
      "delete(value): state awal singly linked list (head → tail); mulai dari head.",
      "bandingkan nilai node dengan target; lanjut ke node berikutnya via nextId.",
      "nilai cocok: node target ditemukan dan akan dihapus.",
      "jika tidak ditemukan atau list kosong: VALUE_NOT_FOUND.",
      "hapus node target dan perbarui pointer nextId tetangga (serta head/tail bila perlu).",
    ],
    search: [
      "search(value): state awal singly linked list (head → tail); mulai dari head.",
      "bandingkan nilai node dengan target; lanjut ke node berikutnya via nextId.",
      "nilai cocok: tandai node sebagai 'found' dan kembalikan nilainya.",
      "jika tidak ditemukan atau list kosong: VALUE_NOT_FOUND.",
    ],
  },
  bst: {
    insert: [
      "insert(value): state awal BST; tolak duplikat (DUPLICATE_VALUE) dan kapasitas penuh.",
      "jika root kosong: buat node baru sebagai root, selesai.",
      "bandingkan value dengan node saat ini; pilih anak kiri atau kanan.",
      "jika slot anak kosong: sisipkan node baru di sana.",
      "jika depth node baru melebihi 5 edge: tolak DEPTH_LIMIT_EXCEEDED.",
    ],
    search: [
      "search(value): state awal BST; mulai penelusuran dari root.",
      "bandingkan value dengan node saat ini; lanjut ke anak kiri/kanan.",
      "nilai cocok: tandai node sebagai 'found' dan kembalikan nilainya.",
      "jika root kosong atau anak arah null: nilai tidak ditemukan (VALUE_NOT_FOUND).",
    ],
    delete: [
      "delete(value): state awal BST; mulai penelusuran dari root.",
      "bandingkan value dengan node saat ini; lanjut ke anak kiri/kanan.",
      "jika root kosong atau anak arah null: nilai tidak ditemukan (VALUE_NOT_FOUND).",
      "node target ditemukan; periksa jumlah anak (0, 1, atau 2).",
      "jika dua anak: cari in-order successor (node terkecil subtree kanan).",
      "jika daun tanpa anak: hapus node dan atur pointer induk menjadi null.",
      "jika satu anak: sambungkan pointer induk langsung ke anak tersebut.",
      "jika dua anak: salin nilai successor ke node target lalu hapus node successor.",
    ],
    inOrder: [
      "inOrder(node): state awal BST; mulai traversal dari root.",
      "kunjungi subtree kiri secara rekursif.",
      "kunjungi node: catat nilainya ke output.",
      "lanjut ke subtree kanan secara rekursif.",
      "traversal selesai; struktur BST tidak berubah.",
    ],
    preOrder: [
      "preOrder(node): state awal BST; mulai traversal dari root.",
      "kunjungi node: catat nilainya ke output.",
      "kunjungi subtree kiri secara rekursif.",
      "lanjut ke subtree kanan secara rekursif.",
      "traversal selesai; struktur BST tidak berubah.",
    ],
    postOrder: [
      "postOrder(node): state awal BST; mulai traversal dari root.",
      "kunjungi subtree kiri secara rekursif.",
      "lanjut ke subtree kanan secara rekursif.",
      "kunjungi node: catat nilainya ke output.",
      "traversal selesai; struktur BST tidak berubah.",
    ],
  },
} as const satisfies Readonly<
  Record<
    StructureType,
    Readonly<Partial<Record<OperationName, readonly string[]>>>
  >
>;

/**
 * Mengembalikan baris-baris pseudocode untuk kombinasi struktur + operasi,
 * atau `undefined` jika kombinasi tidak didukung.
 */
export function getPseudocode(
  structure: StructureType,
  operation: OperationName,
): readonly string[] | undefined {
  return PSEUDOCODE[structure]?.[operation];
}
