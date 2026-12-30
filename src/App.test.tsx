import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "./App";

function notesSheet(): HTMLElement {
  const toggle = screen.getByRole("button", { name: /^Catatan/ });
  const id = toggle.getAttribute("aria-controls");
  const sheet = id ? document.getElementById(id) : null;
  if (!sheet) {
    throw new Error("lembar catatan tidak ditemukan");
  }
  return sheet;
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("App (integration / smoke)", () => {
  it("render awal: judul, tab struktur, empty state, tombol Muat Contoh Data, dan HUD kamera Pas/Tengah", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "Algorynth" })).toBeVisible();
    expect(screen.queryByText("v1.0")).toBeNull();
    expect(screen.queryByText(/struktur valid/i)).toBeNull();

    expect(screen.getByRole("tablist", { name: "Pilih struktur data" })).toBeInTheDocument();
    for (const nama of [
      "Stack: LIFO · dasar → puncak",
      "Queue: FIFO · depan → belakang",
      "Singly Linked List: Node berantai · kepala → ekor",
      "Binary Search Tree: Pohon biner · kiri < node < kanan",
    ]) {
      expect(screen.getByRole("tab", { name: nama })).toBeInTheDocument();
    }
    expect(
      screen.getByRole("tab", { name: "Stack: LIFO · dasar → puncak" })
    ).toHaveAttribute("aria-selected", "true");

    expect(screen.getByRole("button", { name: "Operasi" })).toBeInTheDocument();
    expect(screen.getByText("Stack kosong")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /muat contoh data/i })
    ).toBeVisible();
    expect(
      screen.queryByRole("button", { name: /sesuaikan ke kanvas/ })
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: /pusatkan tampilan/ })
    ).toBeNull();

    await user.click(screen.getByRole("button", { name: /muat contoh data/i }));

    expect(screen.getByText("Puncak: 35")).toBeInTheDocument();
    expect(screen.getByText("Langkah 0/0")).toBeInTheDocument();

    const kamera = screen.getByRole("group", { name: "Kontrol kamera kanvas" });
    expect(kamera).toBeInTheDocument();
    expect(within(kamera).getByText("Pas")).toBeVisible();
    expect(within(kamera).getByText("Tengah")).toBeVisible();
  });

  it("alur Stack: muat preset, jalankan Push, navigasi langkah, input dikosongkan, dan baris pseudocode aktif", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /muat contoh data/i }));
    // Perlambat auto-play agar jendela jeda manual deterministik.
    await user.click(screen.getByRole("radio", { name: "Lambat" }));

    const nilai = screen.getByLabelText("Nilai");
    await user.clear(nilai);
    await user.type(nilai, "42");
    await user.click(screen.getByRole("button", { name: "Jalankan" }));

    expect(nilai).toHaveValue("");
    expect(screen.getByText("Langkah 1/2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Ulangi langkah" })).toBeEnabled();

    // Auto-play aktif; jeda agar navigasi langkah deterministik.
    await user.click(screen.getByRole("button", { name: "Putar atau jeda" }));

    await user.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(screen.getByText("Langkah 2/2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeDisabled();

    // Lembar catatan: tab dan baris pseudocode aktif (aria-current="step").
    await user.click(screen.getByRole("button", { name: /^Catatan/ }));
    for (const tab of ["Penjelasan", "Pseudocode", "Big-O", "Riwayat"]) {
      expect(screen.getByRole("tab", { name: tab })).toBeInTheDocument();
    }
    await user.click(screen.getByRole("tab", { name: "Pseudocode" }));
    const active = within(notesSheet()).getByRole("listitem", {
      current: "step",
    });
    expect(active).toBeVisible();
    expect(active).toHaveTextContent(
      "tambahkan node baru ke puncak (top) stack."
    );

    await user.click(screen.getByRole("button", { name: "Sebelumnya" }));
    expect(screen.getByText("Langkah 1/2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(screen.getByText("Langkah 2/2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Ulangi langkah" }));
    expect(screen.getByText("Langkah 1/2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Putar atau jeda" })).toBeEnabled();

    // Pop dan Peek melalui Jalankan.
    await user.click(screen.getByRole("radio", { name: "Pop" }));
    expect(screen.queryByLabelText("Nilai")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Jalankan" }));
    await user.click(screen.getByRole("button", { name: "Putar atau jeda" }));
    expect(screen.getByText("Langkah 1/3")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(screen.getByText("Langkah 2/3")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ulangi langkah" }));
    expect(screen.getByText("Langkah 1/3")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Peek" }));
    await user.click(screen.getByRole("button", { name: "Jalankan" }));
    await user.click(screen.getByRole("button", { name: "Putar atau jeda" }));
    expect(screen.getByText("Langkah 1/3")).toBeInTheDocument();
  });

  it("validasi error: nilai kosong dan 1000 tidak merusak state", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("radio", { name: "Lambat" }));

    // Tanpa nilai.
    await user.click(screen.getByRole("button", { name: "Jalankan" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Tidak bisa dijalankan"
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Nilai wajib diisi untuk operasi push."
    );
    expect(screen.getByText("Stack kosong")).toBeInTheDocument();
    expect(screen.getByText("Langkah 0/0")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /muat contoh data/i }));

    const nilai = screen.getByLabelText("Nilai");
    await user.type(nilai, "1000");
    await user.click(screen.getByRole("button", { name: "Jalankan" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Tidak bisa dijalankan"
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Nilai harus berada dalam rentang -999 sampai 999."
    );
    expect(nilai).toHaveValue("1000");
    expect(screen.getByText("Langkah 0/0")).toBeInTheDocument();
    expect(screen.getByText("Puncak: 35")).toBeInTheDocument();
    expect(screen.queryByText("Struktur Valid")).toBeNull();
    expect(screen.queryByText(/struktur tidak valid/i)).toBeNull();

    await user.clear(nilai);
    await user.type(nilai, "50");
    await user.click(screen.getByRole("button", { name: "Jalankan" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(nilai).toHaveValue("");
    expect(screen.getByText("Langkah 1/2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Putar atau jeda" }));
  });

  it("perpindahan struktur: Queue DEPAN/BELAKANG, Linked List, BST, dan VALUE_NOT_FOUND", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("radio", { name: "Lambat" }));

    await user.click(screen.getByRole("tab", { name: /^Queue:/ }));
    expect(screen.getByText("Queue kosong")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /muat contoh data/i }));
    expect(screen.getByText("Depan")).toBeInTheDocument();
    expect(screen.getByText("Belakang")).toBeInTheDocument();
    expect(screen.getByText("Depan: 8 · Belakang: 6")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Singly Linked List/ }));
    expect(screen.getByText("Singly Linked List kosong")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /muat contoh data/i }));
    expect(screen.getByText("Kepala")).toBeInTheDocument();
    expect(screen.getByText("Ekor")).toBeInTheDocument();
    const rantai = screen.getByRole("list", {
      name: /Isi Singly Linked List/,
    });
    await user.click(within(rantai).getAllByRole("button")[0]);
    expect(screen.getByLabelText("Nilai")).toHaveValue("12");
    expect(screen.getByText("Kepala: 12 · Ekor: 3")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Binary Search Tree/ }));
    expect(screen.getByText("Binary Search Tree kosong")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /muat contoh data/i }));
    expect(
      screen.getByRole("group", { name: /, 7 node/ })
    ).toBeInTheDocument();
    expect(screen.getByText("Kedalaman: 2 / 5")).toBeInTheDocument();
    expect(screen.queryByText("Struktur Valid")).toBeNull();
    expect(screen.queryByText(/struktur tidak valid/i)).toBeNull();

    // Kembali ke Linked List, cari nilai yang tidak ada.
    await user.click(screen.getByRole("tab", { name: /Singly Linked List/ }));
    await user.click(screen.getByRole("radio", { name: "Search" }));
    const nilai = screen.getByLabelText("Nilai");
    await user.clear(nilai);
    await user.type(nilai, "99");
    await user.click(screen.getByRole("button", { name: "Jalankan" }));
    await user.click(screen.getByRole("button", { name: "Putar atau jeda" }));

    expect(screen.getByText("Langkah 1/5")).toBeInTheDocument();
    const kanvas = screen.getByRole("region", {
      name: /Visualisasi Singly Linked List/,
    });
    expect(
      within(kanvas).getByText(/Nilai tidak ditemukan/i)
    ).toBeVisible();
    const rail = screen.getByRole("complementary", { name: "Operasi" });
    expect(
      within(rail).getByText(
        "Nilai 99 tidak ditemukan pada singly linked list."
      )
    ).toBeInTheDocument();
    // Judul peringatan hanya muncul sekali (kanonik di panel penjelasan).
    expect(
      screen.getAllByText("Peringatan · nilai tidak ditemukan")
    ).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeEnabled();
  });

  it("tema gelap toggle dan tombol Kosongkan (termasuk batch Tambah banyak nilai)", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("radio", { name: "Lambat" }));

    expect(document.documentElement).not.toHaveClass("dark");
    await user.click(
      screen.getByRole("button", { name: "Aktifkan tema gelap" })
    );
    expect(document.documentElement).toHaveClass("dark");
    const keTerang = screen.getByRole("button", {
      name: "Aktifkan tema terang",
    });
    expect(keTerang).toBeVisible();
    await user.click(keTerang);
    expect(document.documentElement).not.toHaveClass("dark");

    expect(screen.getByRole("button", { name: "Kosongkan" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /muat contoh data/i }));
    expect(screen.getByRole("button", { name: "Kosongkan" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Tambah beberapa nilai" }));
    const batchInput = screen.getByLabelText(
      "Daftar nilai"
    );
    await user.type(batchInput, "1, 2, 3");
    await user.click(screen.getByRole("button", { name: "Tambah Semua" }));
    await user.click(screen.getByRole("button", { name: "Ulangi langkah" }));
    expect(screen.getByText("Langkah 1/2")).toBeInTheDocument();
    const tumpukan = screen.getByRole("list", { name: /Isi Stack/ });
    expect(within(tumpukan).getAllByRole("listitem")).toHaveLength(6);
    await user.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(screen.getByText("Langkah 2/2")).toBeInTheDocument();
    expect(within(tumpukan).getAllByRole("listitem")).toHaveLength(7);

    await user.click(screen.getByRole("button", { name: "Kosongkan" }));
    expect(screen.getByText("Stack kosong")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kosongkan" })).toBeDisabled();
    expect(
      screen.queryByRole("button", { name: /sesuaikan ke kanvas/ })
    ).toBeNull();
  });
});
