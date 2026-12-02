# Product Requirements Document (PRD): Netto

| Metadata Dokumen | Detail |
| :--- | :--- |
| **Nama Produk** | **Netto** (Kalkulator HPP & Biaya Admin Marketplace) |
| **Tagline** | Hitung Modal Presisi, Amankan Laba Bersih. |
| **Versi** | v1.0 (MVP Akhir Pekan) |
| **Status** | Siap Pengembangan |
| **Platform Target** | Aplikasi Web Responsif (100% Client-Side) |
| **Stack Utama** | React.js (Vite), Tailwind CSS, Recharts, Lucide React, Vercel |

---

## 1. Ringkasan Produk (Product Overview)

### Latar Belakang Masalah
Banyak penjual online pemula dan pelaku UMKM mengalami kerugian tersembunyi (*boncos*) meskipun omzet penjualan terlihat tinggi. Penyebab utamanya adalah kesalahan dalam menentukan harga jual: penjual sering menghitung persentase biaya admin dari modal (HPP), padahal marketplace memotong komisi dari harga jual akhir setelah diskon, ditambah biaya tetap per pesanan serta biaya program promosi.

### Tujuan Produk
**Netto** hadir sebagai aplikasi web kalkulator profitabilitas *client-side* yang cepat, akurat, dan bebas login. Nama *Netto* merujuk langsung pada fokus utama aplikasi ini: memastikan penjual online di Indonesia mengetahui angka laba bersih yang presisi serta mampu menentukan harga jual optimal lintas marketplace (Shopee, Tokopedia, dan TikTok Shop).

### Target Pengguna
1. **Penjual Online & UMKM (Pengguna Utama):** Pemilik toko online yang membutuhkan simulasi cepat sebelum menentukan harga jual SKU baru atau mengikuti program promosi marketplace.
2. **Rekruter & Klien Teknis (Pengguna Portofolio):** Peninjau portofolio yang mengevaluasi kemampuan rekayasa state reaktif, penanganan logika finansial, dan visualisasi data.

---

## 2. Spesifikasi Fitur Fungsional (MVP)

### FR-1: Input Rincian Modal (HPP & Operasional)
Sistem menyediakan formulir input terstruktur untuk menghitung total modal per unit produk:
* **Nama Produk / SKU (Opsional):** Label identitas produk untuk keperluan penyimpanan riwayat di Netto.
* **Harga Beli / Biaya Produksi (Wajib):** Modal pokok per unit barang dalam Rupiah.
* **Biaya Kemasan (Opsional):** Biaya kardus, *bubble wrap*, lakban, dan stiker per paket.
* **Biaya Operasional & Lainnya (Opsional):** Alokasi biaya cetak resi, tenaga pengemasan, atau penyusutan per pesanan.
* **Output Otomatis:** Menampilkan **Total HPP per Unit** secara *real-time* setiap kali nilai berubah.

### FR-2: Preset & Kustomisasi Potongan Marketplace
Karena struktur biaya marketplace sering diperbarui, Netto menyediakan nilai bawaan (*preset*) berdasarkan struktur tarif 2026 yang tetap dapat diedit secara manual oleh pengguna:

| Komponen Biaya | Preset Shopee (Non-Mall) | Preset Tokopedia & TikTok Shop | Keterangan Input |
| :--- | :--- | :--- | :--- |
| **Biaya Admin / Komisi Dasar** | 10,0% (Kategori Fashion/FMCG) | 9,0% (Komisi Platform) | Input persen (%), bisa diubah sesuai kategori |
| **Biaya Program / Komisi Dinamis** | 4,5% (Promo XTRA) | 8,0% (Komisi Dinamis, maks. Rp60.000) | Input persen (%) dengan opsi batas maksimal (Rp) |
| **Biaya Proses Pesanan** | Rp1.250 | Rp1.250 | Biaya tetap (Rp) per pesanan selesai |
| **PPh Pasal 22 (Opsional)** | 0,5% | 0,5% | Sakelar (*toggle*) aktif/nonaktif sesuai status wajib pajak toko |
| **Biaya Tambahan Kustom** | 0% / Rp0 | 0% / Rp0 | Input fleksibel (misal: biaya layanan Pre-Order 3% atau komisi afiliasi) |

### FR-3: Dua Mode Kalkulasi Reaktif
Pengguna dapat berpindah antar-mode melalui komponen *tab* tanpa kehilangan data HPP yang sudah diisi:

1. **Mode A: Cek Profit (Dari Harga Jual)**
   * **Input:** Harga jual produk (Rp) dan diskon/voucher toko yang ditanggung penjual (Rp).
   * **Output:**
     * Harga dasar pengenaan biaya (Harga Jual setelah diskon penjual).
     * Rincian nominal potongan platform (Rp) dan persentase efektifnya.
     * Dana bersih yang masuk ke saldo penjual (Rp).
     * **Laba Bersih per Unit (Rp)** dan **Persentase Margin Bersih (%)**.
     * Visualisasi **Donut Chart** yang membagi proporsi Harga Jual menjadi tiga bagian: Total HPP, Total Biaya Marketplace, dan Laba Bersih.

2. **Mode B: Rekomendasi Harga Jual (Dari Target Laba)**
   * **Input:** Pilihan target keuntungan dalam nominal (**Rupiah**, misal Rp15.000) atau persentase (**Margin %**, misal 20%), serta opsi pembulatan otomatis (tanpa pembulatan, kelipatan Rp100, atau kelipatan Rp500).
   * **Output:**
     * **Rekomendasi Harga Jual Minimum (Rp)** agar target laba tercapai utuh setelah seluruh potongan.
     * Rincian simulasi potongan berdasarkan harga rekomendasi tersebut.

### FR-4: Tabel Komparasi Lintas Marketplace
Berdasarkan satu data HPP dan harga jual (atau target laba) yang sama, Netto menampilkan tabel perbandingan berdampingan antara **Shopee**, **Tokopedia/TikTok Shop**, dan **Preset Kustom** agar penjual dapat langsung melihat platform mana yang memberikan margin tertinggi untuk SKU tersebut.

### FR-5: Manajemen Daftar SKU Lokal & Ekspor
* **Simpan ke Daftar SKU:** Menyimpan hasil perhitungan ke `localStorage` (dengan kunci `netto_sku_list`) sehingga data tetap ada saat halaman dimuat ulang.
* **Data Contoh Bawaan (*Sample Presets*):** Menyediakan tombol *"Muat Contoh Produk"* berisi 3 sampel SKU realistis (misal: Kaos Oversize, Aksesoris HP, Kopi Bubuk 250g) agar pengunjung portofolio dapat langsung menguji Netto tanpa mengetik dari nol.
* **Salin & Ekspor:** Tombol *"Salin Rincian"* (format teks rapi siap tempel ke WhatsApp/catatan) dan tombol *"Unduh CSV"* (`netto-rekap-sku.csv`) untuk membuka rekap seluruh SKU tersimpan di spreadsheet.

---

## 3. Logika Bisnis & Rumus Perhitungan

### Variabel Dasar
* $HPP$: Total modal per unit (Harga Beli + Kemasan + Operasional).
* $p_{total}$: Total persentase potongan platform dalam desimal (misal $14{,}5\% = 0{,}145$).
* $F_{tetap}$: Total biaya tetap per pesanan dalam Rupiah (misal Rp1.250).
* $H_{bersih}$: Harga jual setelah dikurangi diskon/voucher penjual.

### Rumus Mode Cek Profit
$$\text{Total Potongan} = (H_{bersih} \times p_{total}) + F_{tetap}$$
$$\text{Laba Bersih} = H_{bersih} - HPP - \text{Total Potongan}$$
$$\text{Margin Bersih (\%)} = \left(\frac{\text{Laba Bersih}}{H_{bersih}}\right) \times 100\%$$

### Rumus Mode Rekomendasi Harga Jual
1. **Berdasarkan Target Laba Nominal ($L_{target}$):**
   $$H_{rekomendasi} = \frac{HPP + F_{tetap} + L_{target}}{1 - p_{total}}$$

2. **Berdasarkan Target Margin Persen ($m_{target}$ dalam desimal):**
   $$H_{rekomendasi} = \frac{HPP + F_{tetap}}{1 - p_{total} - m_{target}}$$

### Penanganan Kondisi Batas (Edge Cases)
* **Validasi Pembagi Nol / Negatif:** Pada mode target margin persen, jika $p_{total} + m_{target} \ge 1$ ($100\%$), sistem wajib menampilkan pesan peringatan yang jelas (*"Kombinasi potongan platform dan target margin melebihi 100%, harga jual tidak dapat dihitung"*) alih-alih menampilkan `Infinity` atau `NaN`.
* **Indikator Status Margin:**
  * **Rugi ($\text{Laba Bersih} < 0$):** Status *Loss Alert* dengan selisih kerugian per transaksi.
  * **Margin Tipis ($0\% \le \text{Margin} < 10\%$):** Status *Low Margin Warning* sebagai pengingat risiko biaya iklan atau retur.
  * **Margin Sehat ($\text{Margin} \ge 10\%$):** Status *Healthy Margin*.
* **Input Kosong:** Kolom angka yang dikosongkan pengguna diperlakukan sebagai `0` dalam kalkulasi tanpa memunculkan error.

---

## 4. Kebutuhan Non-Fungsional

* **Performa:** Kalkulasi dan pembaruan grafik berjalan instan di bawah 50ms tanpa jeda muat ulang halaman.
* **Privasi (*Privacy-First*):** Seluruh data HPP dan margin di Netto diproses 100% di browser pengguna tanpa dikirim ke server mana pun.
* **Responsivitas:** Antarmuka mendukung layar desktop maupun ponsel secara proporsional.

---

## 5. Entity Relationship Diagram (ERD)

Meskipun Netto v1.0 beroperasi secara *client-side* menggunakan `localStorage`, perancangan ERD logis berikut berfungsi sebagai cetak biru struktur data *state* aplikasi sekaligus mempermudah migrasi jika di masa depan aplikasi dikembangkan menggunakan basis data relasional (PostgreSQL/MySQL).

```mermaid
erDiagram
    SKU_ITEM ||--|| COST_DETAIL : "memiliki"
    SKU_ITEM ||--|{ PRICING_SIMULATION : "memiliki"
    MARKETPLACE_PRESET ||--o{ PRICING_SIMULATION : "digunakan pada"

    SKU_ITEM {
        string id PK "Unique ID (misal: netto_sku_1733041200)"
        string product_name "Nama produk atau label SKU"
        datetime created_at "Waktu pembuatan"
        datetime updated_at "Waktu pembaruan terakhir"
    }

    COST_DETAIL {
        string id PK "Unique ID biaya"
        string sku_id FK "Relasi ke SKU_ITEM"
        number base_cost "Harga beli / biaya produksi (Rp)"
        number packaging_cost "Biaya kemasan per unit (Rp)"
        number operational_cost "Biaya operasional per unit (Rp)"
        number total_hpp "Total HPP terhitung (Rp)"
    }

    MARKETPLACE_PRESET {
        string id PK "Unique ID preset (misal: shopee_non_mall)"
        string platform_name "Nama platform marketplace"
        float admin_fee_percent "Persentase biaya admin dasar (%)"
        float program_fee_percent "Persentase biaya program/dinamis (%)"
        number program_fee_cap "Batas maksimal biaya program (Rp)"
        number fixed_order_fee "Biaya tetap proses pesanan (Rp)"
        boolean is_custom "Penanda apakah preset bawaan atau kustom"
    }

    PRICING_SIMULATION {
        string id PK "Unique ID simulasi"
        string sku_id FK "Relasi ke SKU_ITEM"
        string preset_id FK "Relasi ke MARKETPLACE_PRESET"
        string calculation_mode "profit_check atau target_price"
        number selling_price "Harga jual (Rp)"
        number seller_discount "Diskon/voucher ditanggung penjual (Rp)"
        boolean include_pph22 "Status pengenaan PPh Pasal 22 (0.5%)"
        float custom_fee_percent "Biaya tambahan kustom (%)"
        number custom_fee_fixed "Biaya tambahan kustom tetap (Rp)"
        number total_platform_fee "Total potongan marketplace (Rp)"
        number net_profit "Laba bersih per unit (Rp)"
        float net_margin_percent "Persentase margin bersih (%)"
    }
```

### Penjelasan Entitas
1. **`SKU_ITEM`:** Entitas induk yang merepresentasikan satu produk yang sedang dihitung atau disimpan pengguna.
2. **`COST_DETAIL`:** Menyimpan rincian komponen modal (HPP) dengan relasi *one-to-one* terhadap `SKU_ITEM`.
3. **`MARKETPLACE_PRESET`:** Menyimpan konfigurasi tarif bawaan platform (Shopee, Tokopedia/TikTok Shop) maupun preset kustom yang dibuat pengguna.
4. **`PRICING_SIMULATION`:** Menyimpan hasil perhitungan harga jual, potongan, dan laba bersih. Relasi *one-to-many* dari `SKU_ITEM` memungkinkan satu produk dibandingkan di beberapa marketplace sekaligus (mendukung fitur FR-4).

---

## 6. Struktur Data State (`localStorage`)

Untuk implementasi v1.0 di browser, entitas pada ERD di atas didenormalisasi menjadi dokumen JSON bersarang di bawah kunci `netto_sku_list`:

```json
{
  "id": "netto_sku_1733041200",
  "productName": "Kaos Cotton Combed 24s",
  "createdAt": "2026-12-01T14:30:00Z",
  "costs": {
    "baseCost": 42000,
    "packagingCost": 1500,
    "operationalCost": 500
  },
  "marketplaceConfig": {
    "presetId": "shopee_non_mall",
    "platformName": "Shopee (Non-Mall)",
    "adminFeePercent": 10.0,
    "programFeePercent": 4.5,
    "programFeeCap": 60000,
    "fixedOrderFee": 1250,
    "includePph22": false
  },
  "pricing": {
    "mode": "profit_check",
    "sellingPrice": 99000,
    "sellerDiscount": 5000,
    "netProfit": 35120,
    "netMarginPercent": 37.36
  }
}
```

---

## 7. Batas Ruang Lingkup (Out of Scope untuk v1.0)

Untuk menjaga agar proyek selesai dalam satu akhir pekan, fitur berikut tidak disertakan pada rilis pertama Netto:
* Sistem autentikasi pengguna (login/register) dan penyimpanan cloud.
* Integrasi API langsung ke Seller Center Shopee/Tokopedia.
* Kalkulasi pajak PPN PKP berjenjang dan pencatatan stok gudang.