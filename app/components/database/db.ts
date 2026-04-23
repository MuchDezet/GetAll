// ============================================================
// db.ts — Local Supplier Database v2
// ─────────────────────────────────────────────────────────────
// CARA TAMBAH DATA BARU:
//   1. Tambah entry baru di SEED_DATA (id harus lanjut dari yang terakhir)
//   2. Naikkan SEED_VERSION satu angka (misal: 1 → 2)
//   3. Simpan file & refresh browser → data otomatis masuk tanpa klik Reset
//
// CARA HAPUS DATA:
//   - Hapus dari UI → data hilang permanen, tidak akan balik lagi
//   - Klik Reset DB di UI → semua data kembali ke seed (termasuk yang dihapus)
// ============================================================

import { useState, useEffect, useCallback } from "react";

// ─── Interface ────────────────────────────────────────────────
export interface Supplier {
  id: number;
  nama: string;
  pageLink: string;
  barang: string;
  email: string;
  akunTiktok: string;
  hargaIdr: number;
  hargaUsd?: number;
  status: "Verified" | "Pending";
  rating: number;
  sales: number;
  note: string;
  picture?: string;
  isBookmarked: boolean;
  category: "Affiliate" | "Supplier" | "Lainnya";
}

// ─── ⚙️ VERSI SEED ────────────────────────────────────────────
// !! WAJIB dinaikkan setiap kali kamu tambah/ubah SEED_DATA !!
// Contoh: tambah id 6 → ganti SEED_VERSION dari 1 ke 2
const SEED_VERSION = 1;

// ─── Seed Data ────────────────────────────────────────────────
// Tambah entry baru di bawah, lalu naikkan SEED_VERSION di atas.
const SEED_DATA: Supplier[] = [
  {
    id: 1,
    nama: "Toko Maju Jaya",
    pageLink: "https://tokopedia.com/majujaya",
    barang: "Sepatu Sneakers Premium",
    email: "majujaya@email.com",
    akunTiktok: "@majujaya_official",
    hargaIdr: 350000,
    hargaUsd: 22,
    status: "Verified",
    rating: 4.9,
    sales: 1240,
    note: "Supplier terpercaya dengan kualitas premium. Pengiriman cepat dan packaging rapi.",
    picture: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80",
    isBookmarked: false,
    category: "Supplier",
  },
  {
    id: 2,
    nama: "CV Berkah Abadi",
    pageLink: "https://shopee.co.id/berkah_abadi",
    barang: "Tas Kulit Wanita",
    email: "berkah.abadi@gmail.com",
    akunTiktok: "@berkah_abadi_id",
    hargaIdr: 275000,
    status: "Verified",
    rating: 4.7,
    sales: 870,
    note: "Produk kulit asli dengan pilihan warna beragam. MOQ 5 pcs.",
    picture: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80",
    isBookmarked: true,
    category: "Supplier",
  },
  {
    id: 3,
    nama: "UD Sumber Rezeki",
    pageLink: "https://bukalapak.com/sumber_rezeki",
    barang: "Kemeja Batik Pria",
    email: "sumberrezeki@yahoo.com",
    akunTiktok: "@sumber_rezeki_batik",
    hargaIdr: 180000,
    status: "Pending",
    rating: 4.5,
    sales: 430,
    note: "Batik tulis handmade dari pengrajin lokal Yogyakarta.",
    picture: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&q=80",
    isBookmarked: false,
    category: "Supplier",
  },
  {
    id: 4,
    nama: "PT Nusantara Goods",
    pageLink: "https://tokopedia.com/nusantara_goods",
    barang: "Parfum Lokal Oud Series",
    email: "nusantara.goods@business.com",
    akunTiktok: "@nusantara_goods",
    hargaIdr: 215000,
    hargaUsd: 14,
    status: "Verified",
    rating: 4.8,
    sales: 2100,
    note: "Parfum premium dengan bahan baku oud asli. Best seller di TikTok.",
    picture: "https://images.unsplash.com/photo-1541643600914-78b084683702?w=400&q=80",
    isBookmarked: false,
    category: "Affiliate",
  },
  {
    id: 5,
    nama: "Galeri Aksesori",
    pageLink: "https://shopee.co.id/galeri_aksesori",
    barang: "Jam Tangan Vintage",
    email: "galeriaksesori@gmail.com",
    akunTiktok: "@galeri_aksesori_id",
    hargaIdr: 420000,
    status: "Verified",
    rating: 4.6,
    sales: 560,
    note: "Koleksi jam tangan vintage dengan mekanisme Jepang. Garansi 1 tahun.",
    picture: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80",
    isBookmarked: false,
    category: "Lainnya",
  },

  // ── Tambah entry baru di sini ──────────────────────────────
  // Setelah tambah, naikkan SEED_VERSION di atas!
  //
  // {
  //   id: 6,
  //   nama: "Nama Toko",
  //   pageLink: "https://tokopedia.com/...",
  //   barang: "Nama Produk",
  //   email: "email@gmail.com",
  //   akunTiktok: "@akun_tiktok",
  //   hargaIdr: 150000,
  //   hargaUsd: 10,         // opsional, hapus kalau tidak ada
  //   status: "Verified",   // "Verified" atau "Pending"
  //   rating: 4.5,
  //   sales: 300,
  //   note: "Deskripsi singkat supplier...",
  //   picture: "https://images.unsplash.com/photo-XXXXX?w=400&q=80",
  //   isBookmarked: false,
  // },
];

// ─── Storage Keys ─────────────────────────────────────────────
const STORAGE_KEY = "supplier_db";
const DELETED_KEY = "supplier_db_deleted";
const VERSION_KEY = "supplier_db_version";

// ─── Custom Event ─────────────────────────────────────────────
const DB_CHANGE_EVENT = "supplier_db_change";

function dispatchDbChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(DB_CHANGE_EVENT));
  }
}

// ─── Internal Helpers ─────────────────────────────────────────

function getDeletedIds(): Set<number> {
  try {
    const raw = localStorage.getItem(DELETED_KEY);
    return raw ? new Set(JSON.parse(raw) as number[]) : new Set();
  } catch {
    return new Set();
  }
}

function addDeletedId(id: number): void {
  const deleted = getDeletedIds();
  deleted.add(id);
  localStorage.setItem(DELETED_KEY, JSON.stringify([...deleted]));
}

function saveAll(suppliers: Supplier[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(suppliers));
  dispatchDbChange();
}

// ─── Core: getAll ─────────────────────────────────────────────
/**
 * Smart load logic:
 * 1. Kalau SEED_VERSION naik → merge seed baru ke data user yang ada.
 *    Data user yang sudah diedit TIDAK tertimpa, seed baru ditambahkan.
 * 2. Kalau versi sama → hanya merge seed baru yang belum ada.
 * 3. Data yang sudah dihapus user tidak akan pernah muncul lagi
 *    kecuali klik Reset DB.
 */
export function getAll(): Supplier[] {
  if (typeof window === "undefined") return SEED_DATA;

  try {
    const savedVersion = Number(localStorage.getItem(VERSION_KEY) ?? "0");
    const deletedIds = getDeletedIds();
    const raw = localStorage.getItem(STORAGE_KEY);

    // ── Versi berubah: merge seed baru ke data user ────────────
    if (savedVersion !== SEED_VERSION) {
      let base: Supplier[];

      if (raw) {
        const stored = JSON.parse(raw) as Supplier[];
        const storedMap = new Map(stored.map((s) => [s.id, s]));
        const newSeeds = SEED_DATA.filter(
          (s) => !storedMap.has(s.id) && !deletedIds.has(s.id)
        );
        base = [...stored, ...newSeeds];
      } else {
        base = SEED_DATA.filter((s) => !deletedIds.has(s.id));
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(base));
      localStorage.setItem(VERSION_KEY, String(SEED_VERSION));
      return base;
    }

    // ── Versi sama: normal load ────────────────────────────────
    if (!raw) {
      const initial = SEED_DATA.filter((s) => !deletedIds.has(s.id));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    const stored = JSON.parse(raw) as Supplier[];
    const storedIds = new Set(stored.map((s) => s.id));
    const newSeeds = SEED_DATA.filter(
      (s) => !storedIds.has(s.id) && !deletedIds.has(s.id)
    );

    if (newSeeds.length > 0) {
      const merged = [...stored, ...newSeeds];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }

    return stored;
  } catch {
    return SEED_DATA;
  }
}

// ─── CRUD ─────────────────────────────────────────────────────

export function getById(id: number): Supplier | undefined {
  return getAll().find((s) => s.id === id);
}

export function insert(data: Omit<Supplier, "id">): Supplier {
  const all = getAll();
  const nextId = all.length > 0 ? Math.max(...all.map((s) => s.id)) + 1 : 1;
  const created: Supplier = { id: nextId, ...data };
  saveAll([...all, created]);
  return created;
}

export function update(
  id: number,
  changes: Partial<Omit<Supplier, "id">>
): Supplier | null {
  const all = getAll();
  const idx = all.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  const updated = { ...all[idx], ...changes };
  all[idx] = updated;
  saveAll(all);
  return updated;
}

export function remove(id: number): boolean {
  const all = getAll();
  const filtered = all.filter((s) => s.id !== id);
  if (filtered.length === all.length) return false;
  addDeletedId(id); // tandai supaya tidak di-merge balik
  saveAll(filtered);
  return true;
}

export function toggleBookmark(id: number): Supplier | null {
  const supplier = getById(id);
  if (!supplier) return null;
  return update(id, { isBookmarked: !supplier.isBookmarked });
}

export function resetToSeed(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(DELETED_KEY);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
  localStorage.setItem(VERSION_KEY, String(SEED_VERSION));
  dispatchDbChange();
}

// ─── Stats ────────────────────────────────────────────────────

export function getStats(suppliers: Supplier[]) {
  const total = suppliers.length;
  const avgRating = total > 0
    ? (suppliers.reduce((sum, s) => sum + s.rating, 0) / total).toFixed(2)
    : "0.00";
  const marketCap = suppliers.reduce((sum, s) => sum + s.hargaIdr * s.sales, 0);
  const hotDeals = suppliers.filter((s) => s.sales > 500).length;
  return { total, avgRating, marketCap, hotDeals };
}

// ─── React Hook ───────────────────────────────────────────────

export function useSupplierDB() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(() => {
    setSuppliers(getAll());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    load();
    window.addEventListener(DB_CHANGE_EVENT, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(DB_CHANGE_EVENT, load);
      window.removeEventListener("storage", load);
    };
  }, [load]);

  const addSupplier = useCallback((data: Omit<Supplier, "id">) => {
    const created = insert(data);
    setSuppliers(getAll());
    return created;
  }, []);

  const updateSupplier = useCallback(
    (id: number, changes: Partial<Omit<Supplier, "id">>) => {
      const updated = update(id, changes);
      setSuppliers(getAll());
      return updated;
    },
    []
  );

  const deleteSupplier = useCallback((id: number) => {
    const ok = remove(id);
    if (ok) setSuppliers(getAll());
    return ok;
  }, []);

  const bookmarkSupplier = useCallback((id: number) => {
    const result = toggleBookmark(id);
    setSuppliers(getAll());
    return result;
  }, []);

  const resetDB = useCallback(() => {
    resetToSeed();
    setSuppliers(getAll());
  }, []);

  return {
    suppliers,
    isLoading,
    stats: getStats(suppliers),
    bookmarkSupplier,
  };
}