# Algorynth — Data Structure Visualizer — Tech Stack

**Versi:** 1.0.0 | **Target:** MVP satu developer | **Bahasa UI/README:** Indonesia

## 1. Stack Terpilih

TypeScript, React, Vite, Tailwind CSS, SVG/HTML, Vitest, React Testing Library, jsdom, dan ESLint.

Versi aktual mengikuti `package.json` dan `package-lock.json`. Baseline Tahap 1 yang terpasang: Node `22.16.0`, TypeScript `6.0.3`, React `19.3.1`, Vite `8.4.6`, Tailwind CSS `4.3.5` + `@tailwindcss/vite` `4.3.5`, Vitest `5.1.2`, jsdom `29.1.1`, React Testing Library `16.3.3`, `@testing-library/jest-dom` `8.0.0`, dan ESLint `10.17.0`. Tidak ada upgrade dependency pada Tahap 1.

## 2. Peran dan Alasan

- **TypeScript strict** untuk tipe data, model internal, dan kontrak hasil operasi.
- **React** untuk UI deklaratif dan komponen visual.
- **Vite** untuk development server dan build.
- **Tailwind CSS v4** melalui plugin Vite resmi (`@tailwindcss/vite`) dan `@import "tailwindcss"` untuk styling; token tema final ditetapkan pada Tahap 7.
- **SVG/HTML** untuk node, edge, dan visualisasi struktur; layout BST dihitung di core murni.
- **Vitest + jsdom + React Testing Library** untuk unit test core, test reducer/playback, dan test interaksi UI.
- **@testing-library/jest-dom** melalui `@testing-library/jest-dom/vitest` untuk matcher DOM pada Vitest 5.
- **ESLint** dengan flat config untuk kualitas kode; batas core terhadap React/DOM ditambahkan pada Tahap 2.

Stack dipilih untuk mengurangi kompleksitas dan mendukung pembelajaran tanpa layanan yang tidak diperlukan.

## 3. Prinsip Implementasi

- Dependency minimum; tidak menambah dependency besar tanpa alasan dan persetujuan.
- Pisahkan logika inti (`src/core/`) dari antarmuka; core tidak mengimpor React/DOM.
- Gunakan model eksplisit, validasi ketat di core, dan snapshot immutable.
- Tetapkan versi tools melalui manifest/lockfile dan dokumentasikan setup di README.
- Jangan upgrade major tanpa alasan dan regression test.
- Aplikasi hanya berjalan sebagai web client-side; tidak ada ekspor/impor file pada MVP.

## 4. Arsitektur Tingkat Tinggi

```text
React UI (src/components)
  → Operation Controller (src/controller)
  → Validator (src/core/validators)
  → Structure Engine (src/core/engines)
  → OperationResult (steps + finalNodes)
  → State/History Playback (reducer + hook)
  → Layout Core (src/core/layouts/) → SVG/HTML Visualizer
  → Explanation, Pseudocode, Big-O Panel
```

Engine, validator, layout, dan model core tidak bergantung pada React/DOM. Detail batas modul ada di `docs/ARCHITECTURE.md`.

## 5. Lingkungan dan Konfigurasi

- Node `22.16.0` memenuhi kebutuhan Vite 8, Vitest 5, dan ESLint 10 yang terpasang.
- `tsconfig.app.json` memakai `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, dan tipe `vite/client` + `vitest/globals`.
- `tsconfig.node.json` memakai `strict: true` untuk `vite.config.ts`.
- `vite.config.ts` sudah memuat plugin React, plugin Tailwind, Vitest dengan environment `jsdom`, `globals: true`, dan `setupFiles: "./src/test/setup.ts"`.
- `src/test/setup.ts` mengimpor `@testing-library/jest-dom/vitest`.
- Jangan commit secret, file `.env`, atau artefak build; dokumentasikan build, run, dan test di README.

## 6. Pengujian

- Test unit core untuk Stack, Queue, Singly Linked List, BST, validator, ID deterministik, snapshot immutable, kapasitas, kedalaman, duplikasi, dan not-found.
- Test layout BST untuk pohon seimbang, skewed, dan batas maksimum; pastikan tidak overlap.
- Test reducer/playback untuk step maju/mundur, play/pause, "Ulangi langkah", "Kosongkan struktur", perpindahan struktur, dan timer tanpa stale closure.
- Test React Testing Library untuk alur utama, error/warning state, aksesibilitas keyboard, dan empty state.
- Script yang tersedia: `npm test` (`vitest run`), `npm run test:watch`, `npm run lint`, `npm run build`, `npm run dev`, dan `npm run preview`.
- Verifikasi baseline Tahap 1: `npx tsc --noEmit -p tsconfig.app.json`, `npx tsc --noEmit -p tsconfig.node.json`, `npm test`, `npm run lint`.

## 7. Tidak Digunakan pada MVP

Login, database, cloud save, file/JSON import/export, compiler online, Graph, Heap, AVL, quiz, leaderboard, analytics, dan telemetry.
