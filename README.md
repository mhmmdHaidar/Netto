# Netto (Kalkulator HPP & Biaya Admin Marketplace)

> Hitung Modal Presisi, Amankan Laba Bersih.

**Netto** adalah aplikasi web kalkulator profitabilitas dan penentu harga jual lintas marketplace (Shopee, Tokopedia & TikTok Shop, serta Preset Kustom) yang berjalan **100% di sisi klien** (*client-side*) tanpa login dan tanpa mengirim data ke server.

## Fitur Utama

- **Rincian Modal & HPP Real-Time:** Menghitung total Harga Pokok Penjualan (HPP) per unit dari harga beli/produksi, biaya kemasan, dan biaya operasional lainnya.
- **Preset & Kustomisasi Tarif Marketplace (2026):** Menyediakan tarif bawaan **Shopee (Non-Mall)**, **Tokopedia & TikTok Shop**, dan **Preset Kustom** yang seluruhnya dapat disesuaikan manual, termasuk batas maksimal biaya program (`programFeeCap`), biaya proses pesanan tetap, sakelar **PPh Pasal 22 (0,5%)**, serta biaya tambahan kustom (`%` dan `Rp`).
- **Dua Mode Kalkulasi Reaktif:**
  - **Cek Profit:** Menghitung harga dasar pengenaan biaya (setelah diskon penjual), rincian potongan platform, dana bersih masuk saldo, laba bersih (Rp), dan margin bersih (%).
  - **Rekomendasi Harga Jual:** Menghitung harga jual minimum dari target laba nominal (Rp) atau target margin (%) dengan opsi pembulatan ke atas (`Tanpa pembulatan`, kelipatan `Rp100`, atau `Rp500`), termasuk validasi kombinasi potongan + target margin >= 100%.
- **Visualisasi & Indikator Status Margin:** Menampilkan **Donut Chart** proporsi Harga Jual (Total HPP, Biaya Marketplace, dan Laba Bersih) serta status kesehatan margin (**Margin Sehat**, **Margin Tipis**, dan **Rugi / Loss Alert**).
- **Komparasi Lintas Marketplace:** Membandingkan satu data HPP dan harga jual/target laba di ketiga platform secara berdampingan untuk menyorot margin tertinggi atau harga minimum terendah.
- **Manajemen Daftar SKU Lokal & Ekspor:**
  - Menyimpan data SKU ke `localStorage` pada kunci `netto_sku_list`.
  - Tombol **Muat Contoh Produk** berisi 3 sampel SKU realistis untuk pengujian instan.
  - Utilitas **Salin Rincian** (format teks siap tempel ke WhatsApp) dan **Unduh CSV** (`netto-rekap-sku.csv`).
- **Petunjuk & Kamus Istilah `(i)`:** Panduan terpadu berisi penjelasan 18 istilah finansial marketplace (HPP, SKU, biaya admin, biaya program, cap, PPh 22, dana bersih, laba bersih, margin, dan alur penggunaan) dengan fitur pencarian dan filter kategori.

## Tech Stack

- **Frontend:** React 18 (Vite)
- **Styling:** Tailwind CSS v4
- **Visualisasi Data:** Recharts
- **Ikon:** Lucide React
- **Pengujian:** Vitest

## Struktur Proyek

```text
Netto/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx
    ├── index.css
    ├── constants/
    │   ├── glossaryItems.js            # Data kamus istilah & panduan pemula (i)
    │   ├── marketplacePresets.js       # Preset tarif marketplace 2026 & konstanta mode
    │   └── sampleSkus.js               # 3 contoh SKU realistis (Sehat, Tipis, Rugi)
    ├── hooks/
    │   └── useNettoCalculator.js       # Manajemen state reaktif kalkulator & daftar SKU
    ├── utils/
    │   ├── nettoEngine.js              # Pure functions kalkulasi HPP, Mode A, Mode B, komparasi
    │   ├── storage.js                  # Operasi CRUD aman localStorage (netto_sku_list)
    │   ├── exportUtils.js              # Format teks WhatsApp & generator CSV (UTF-8 BOM)
    │   └── formatters.js               # Format Rupiah, persen, dan tanggal (Intl id-ID)
    └── components/
        ├── calculator/                 # Form HPP, preset marketplace, mode tab, ringkasan, chart
        ├── comparison/                 # Tabel & kartu komparasi lintas marketplace
        ├── guide/                      # Dialog Petunjuk & Kamus Istilah (i)
        ├── layout/                     # Navbar responsif
        ├── sku/                        # Daftar SKU tersimpan & ekspor CSV
        └── ui/                         # Komponen input Rupiah/persen & notifikasi toast
```

## Cara Menjalankan Secara Lokal

```bash
# 1. Instal dependensi
npm install

# 2. Jalankan server pengembangan
npm run dev

# 3. Jalankan unit test
npm test

# 4. Build versi produksi
npm run build
```

## Privasi Data

Seluruh perhitungan HPP, harga jual, dan daftar SKU tersimpan (`netto_sku_list`) diproses 100% di browser pengguna tanpa koneksi ke backend atau server eksternal.
