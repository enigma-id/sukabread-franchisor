# Frontend Franchisor — Laporan Outlet: Hapus Tab "Penjualan Produk" & Kolom Baru Tab "Penjualan Menu"

**Date:** 2026-10-21
**Status:** Implemented
**Repo:** `franq-franchisor` (React + Vite + Redux/RTK Query)
**Backend ref:** `franq/backend` — `GET /report/franchise/product-item` (+ `/summary`)

---

## Problem

1. Tab **"Penjualan Produk"** di halaman **detail Laporan Outlet** (`/report/outlet/:outletId`) dianggap tidak perlu → dihapus.
2. Bentuk row `GET /report/franchise/product-item` berubah: qty & nett sekarang **dipecah paid / outstanding / total**, plus ada kolom **`outlet`**. Kolom tabel FE yang lama masih memakai field `quantity` (field ini tidak ada lagi di row baru) → kolom Qty akan tampil **0** dan data paid/outstanding tidak terlihat.

Bentuk row baru:

```jsonc
{
  "date": "2026-10-21",
  "outlet": "Kunjungan",
  "menu": "Abbah Iced Lemon Tea",
  "category": "Non Coffee",
  "paid_qty": 1,
  "outstanding_qty": 0,
  "total_qty": 1,
  "unit_nett": 30000,
  "paid_nett": 30000,
  "outstanding_nett": 0,
  "total_nett": 30000
}
```

Bentuk summary baru:

```jsonc
{
  "total_paid_qty": 4487,
  "total_outstanding_qty": 78,
  "total_qty": 4565,
  "total_paid_nett": 87370500,
  "total_outstanding_nett": 1432000,
  "total_nett": 88802500
}
```

---

## Keputusan (hasil klarifikasi)

| # | Topik | Keputusan |
|---|---|---|
| 1 | Hapus tab "Penjualan Produk" | Dihapus dari **kedua varian** tab detail Laporan Outlet — brand `outlet` (`TABS_OUTLET`) **dan** brand `mitra` (`TABS_MITRA`). Import + cabang render-nya ikut dibuang. |
| 2 | Cakupan perubahan kolom Penjualan Menu | **Semua konsumen endpoint `/report/franchise/product-item`** — tab detail Laporan Outlet + halaman **standalone POS** (`/report/pos/product-item`) & **Mitra** (`/report/mitra/product-item`) yang memakai config yang sama. |
| 3 | Kolom Outlet di mode terkunci | **Disembunyikan** saat dipakai sebagai tab detail outlet (`lockOutlet`) karena outlet sudah terkunci (nilainya konstan/redundan); **tetap tampil** di halaman standalone. |
| 4 | Daftar kolom | Semua field row ditampilkan: **Date · Outlet · Menu · Category · Paid Qty · Outstanding Qty · Total Qty · Unit Price · Paid Nett · Outstanding Nett · Total Nett**. Kolom teks (Date/Outlet/Menu/Category) sortable; kolom qty/nett tidak. |
| 5 | Summary | **Tidak berubah** — tetap "Total Qty" (`total_qty`) & "Total Nett" (`total_nett`). Kedua field itu masih ada di summary baru, jadi kartu ringkasan di tab tetap seperti sekarang. |
| 6 | Halaman B2B | **Tidak diubah** — memakai endpoint berbeda (`/report/b2b/product-item`). |
| 7 | Alur kerja | **Implement dulu, markdown menyusul** (batch ini) — sama seperti batch tab Mutasi Saldo/Point. |

---

## Perubahan per Area

### A. Detail Laporan Outlet — `report/outlet/detail.tsx`

- `TABS_OUTLET` & `TABS_MITRA`: buang entri `{ key: "product-sales", label: "Penjualan Produk" }`.
- Buang import `ProductSalesReport` (dari `report/pos/productSales`) dan cabang render `{activeTab === "product-sales" && <ProductSalesReport outletId={outletId} />}`.
- Tab **"Penjualan Menu"** (`product-item`) tetap.

### B. Config kolom POS — `report/pos/table/product-item.config.tsx`

File ini dipakai **dua-duanya**: tab detail outlet (via `lockOutlet`) dan halaman standalone POS.

- Tambah param **`lockOutlet?: boolean`** pada `createTableConfig` → kolom **`outlet`** hanya disisipkan bila `lockOutlet` **false** (standalone); pada tab detail outlet kolom itu tidak dirender.
- Ganti kolom lama (`quantity`) dengan kolom baru: `paid_qty`, `outstanding_qty`, `total_qty`, `paid_nett`, `outstanding_nett`; pertahankan `date`, `menu`, `category`, `unit_nett`, `total_nett`. Judul `total_nett` dari "Total Price" → **"Total Nett"** (menyesuaikan pasangan `_nett` baru).
- Tipe row dari `ProductSalesRow` → **`ProductItemRow`** (lihat bagian E).

### C. Config kolom Mitra — `report/mitra/table/product-item.config.tsx`

- Halaman standalone (belum terkunci) → kolom **`outlet`** **selalu** tampil.
- Kolom lain sama seperti B (`paid_qty`, `outstanding_qty`, `total_qty`, `paid_nett`, `outstanding_nett`, dst.), tipe row `ProductItemRow`.
- Filter-nya (`mitra/productItem.tsx`) tidak berubah — tetap rentang tanggal + select outlet.

### D. Body reusable — `report/pos/productItem.tsx`

- Teruskan `lockOutlet` ke `createTableConfig(...)` supaya kolom `outlet` disembunyikan saat dipakai sebagai tab detail.

### E. Types — `services/types/reports.ts`

- Tambah interface **`ProductItemRow`** (`date`, `outlet`, `menu`, `category`, `paid_qty`, `outstanding_qty`, `total_qty`, `unit_nett`, `paid_nett`, `outstanding_nett`, `total_nett`). Sebelumnya config menu nyantol ke `ProductSalesRow` (bentuk lama, tidak match lagi).
- `ProductSalesRow` **tetap** ada (masih dipakai tab/halaman Penjualan Produk).

### F. Yang tidak berubah

- Summary tab Penjualan Menu (`OverviewCards` — Total Qty & Total Nett) & endpoint `/summary`.
- Filter tab Penjualan Menu (`product-item.filter.tsx`) — tetap periode (bulan) saat `lockOutlet`, rentang tanggal di standalone.
- Halaman **B2B** `/report/b2b/product-item` + config-nya (`/report/b2b/product-item`).
- Halaman **standalone Penjualan Produk** (`/report/pos/product-sales`, `/report/mitra/product-sales`) & tab "Penjualan Produk" yang sudah **tidak** dipakai di detail.
- Service/API (`report/api.tsx`, `report/hooks.tsx`), route, permission, dan komponen tabel generik.

---

## File yang Diubah

| File | Perubahan |
|---|---|
| `src/pages/report/outlet/detail.tsx` | Hapus tab "Penjualan Produk" dari `TABS_OUTLET` & `TABS_MITRA` (+ import & cabang render `ProductSalesReport`) |
| `src/pages/report/pos/table/product-item.config.tsx` | Kolom baru tab Penjualan Menu; kolom `outlet` conditional via `lockOutlet`; tipe `ProductItemRow` |
| `src/pages/report/mitra/table/product-item.config.tsx` | Kolom baru tab Penjualan Menu (kolom `outlet` selalu tampil); tipe `ProductItemRow` |
| `src/pages/report/pos/productItem.tsx` | Teruskan `lockOutlet` ke `createTableConfig` |
| `src/services/types/reports.ts` | Tambah `ProductItemRow` |

**Dibuat:** `docs/feature/laporan-outlet-penjualan-menu.md` (dokumen ini).
**Dihapus:** tidak ada (file `pos/productSales.tsx` & `product-sales.config.tsx` **tetap** dipakai halaman standalone Penjualan Produk).

---

## Verifikasi

1. `npx tsc -b` bersih; `npx eslint` file berubah **0 error** (hanya warning `exhaustive-deps` yang sudah ada sebelumnya di `detail.tsx`/`productItem.tsx`).
2. **Detail Laporan Outlet** (brand `outlet` & `mitra`): tab bar **tidak** lagi menampilkan "Penjualan Produk".
3. **Tab Penjualan Menu** (detail outlet, `lockOutlet`):
   - Kolom: Date, Menu, Category, Paid Qty, Outstanding Qty, Total Qty, Unit Price, Paid Nett, Outstanding Nett, Total Nett — **tanpa** kolom Outlet.
   - Request `GET /report/franchise/product-item?outlet_id=<id>&periode=YYYY-MM`; summary tetap 2 kartu (Total Qty & Total Nett).
4. **Halaman standalone** `/report/pos/product-item` & `/report/mitra/product-item`: kolom sama **plus** kolom Outlet; filter masih rentang tanggal + select outlet.
5. **Regresi**: tab/halaman "Penjualan Produk" (`/report/pos/product-sales`, `/report/mitra/product-sales`, `/report/b2b/*`) tetap tampil seperti sebelumnya.

---

## Catatan / Risiko

1. **Judul kolom nett = usulan.** "Paid Nett / Outstanding Nett / Total Nett" dipilih agar konsisten dengan penamaan field `_nett` dan pasangan `Paid/Outstanding/Total`. Judul `total_nett` yang dulu "Total Price" ikut di-rename → **"Total Nett"**. Kalau mau istilah lain, tinggal ganti label di config.
2. **B2B belum diadaptasi.** Halaman `/report/b2b/product-item` memakai endpoint `GET /report/b2b/product-item` yang berbeda. Bila BE ikut mengubah shape endpoint B2B, config B2B (`report/b2b/table/product-item.config.tsx`) perlu penyesuaian serupa (di luar scope batch ini).
3. **Field `quantity` tidak lagi dipakai** di config `product-item` (digantikan `paid_qty`/`outstanding_qty`/`total_qty`). `ProductSalesRow.quantity` tetap dipakai report Penjualan Produk.
4. **Summary BE belum menerapkan `periode`.** Masih relevan dari batch [filter-periode](./laporan-outlet-filter-periode.md): summary `product-item` belum memanggil resolver periode di BE, jadi kartu ringkasan bisa tampil all-time sampai BE diperbaiki (di luar scope FE).
5. **Verifikasi tampilan butuh backend jalan.** Perubahan ini belum diverifikasi secara visual di app (hanya `tsc` + `eslint`) — perlu dicek manual di running app.
6. **Dokumen Laporan Outlet sebelumnya sudah stale** terhadap daftar tab terbaru (`laporan-outlet-per-outlet-dan-dashboard-live-map.md` & `laporan-outlet-tab-mutasi-saldo-point.md` masih mencantumkan "Penjualan Produk" dan belum memuat tab Mutasi Saldo/Point). Batch ini **tidak** menulis ulang dokumen lama tersebut — permintaan sinkronisasi terpisah bila diperlukan.
