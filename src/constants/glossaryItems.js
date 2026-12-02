/**
 * Data kamus istilah dan petunjuk penggunaan Netto untuk penjual pemula.
 * Seluruh penjelasan memakai bahasa Indonesia sederhana dengan contoh angka konkret.
 */

export const GUIDE_CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'modal', label: 'Modal & HPP' },
  { id: 'platform', label: 'Potongan Marketplace' },
  { id: 'profit', label: 'Laba & Margin' },
  { id: 'workflow', label: 'Cara Menggunakan' },
];

export const GLOSSARY_ITEMS = [
  {
    id: 'hpp',
    category: 'modal',
    term: 'HPP (Harga Pokok Penjualan)',
    shortTag: 'Modal & HPP',
    summary:
      'Total modal murni yang Anda keluarkan untuk menyiapkan satu unit produk sampai siap dikirim ke pembeli.',
    formulaOrExample:
      'Rumus: Harga Beli + Biaya Kemasan + Operasional. Contoh: Rp42.000 + Rp1.500 + Rp500 = Rp44.000.',
  },
  {
    id: 'sku',
    category: 'modal',
    term: 'SKU (Stock Keeping Unit)',
    shortTag: 'Modal & HPP',
    summary:
      'Kode atau nama identitas produk agar setiap varian barang mudah dicatat, disimpan, dan dibandingkan keuntungannya.',
    formulaOrExample:
      'Contoh: "Kaos Oversize Cotton Combed 24s" atau "Kopi Bubuk Arabika Gayo 250g".',
  },
  {
    id: 'biaya_kemasan_ops',
    category: 'modal',
    term: 'Biaya Kemasan & Operasional Lainnya',
    shortTag: 'Modal & HPP',
    summary:
      'Biaya pendukung per paket seperti kardus, bubble wrap, lakban, stiker label, kertas resi, serta alokasi tenaga pengemasan.',
    formulaOrExample:
      'Jika dikosongkan, Netto menganggap nilainya Rp0. Tetap isi estimasinya agar laba tidak terlihat lebih besar dari kenyataan.',
  },
  {
    id: 'harga_dasar',
    category: 'platform',
    term: 'Harga Dasar Kena Biaya',
    shortTag: 'Potongan Marketplace',
    summary:
      'Harga jual setelah dikurangi diskon atau voucher yang ditanggung toko sendiri. Marketplace menghitung persentase komisi dari angka ini, bukan dari modal HPP.',
    formulaOrExample:
      'Contoh: Harga Jual Rp99.000 dikurangi Diskon Penjual Rp5.000 = Harga Dasar Rp94.000.',
  },
  {
    id: 'biaya_admin',
    category: 'platform',
    term: 'Biaya Admin Dasar (%)',
    shortTag: 'Potongan Marketplace',
    summary:
      'Komisi pokok yang dipotong marketplace pada setiap pesanan selesai. Besarannya berbeda tergantung kategori produk dan status toko.',
    formulaOrExample:
      'Preset bawaan 2026: Shopee Non-Mall 10% (Fashion/FMCG), Tokopedia & TikTok Shop 9%. Dapat diubah manual sesuai kategori Anda.',
  },
  {
    id: 'biaya_program',
    category: 'platform',
    term: 'Biaya Program / Komisi Dinamis (%)',
    shortTag: 'Potongan Marketplace',
    summary:
      'Potongan tambahan apabila toko mengikuti program promosi platform seperti Promo XTRA, Gratis Ongkir XTRA, atau Komisi Dinamis.',
    formulaOrExample:
      'Preset bawaan: Shopee 4,5%, Tokopedia & TikTok Shop 8%. Isi 0% jika toko Anda tidak mengikuti program tersebut.',
  },
  {
    id: 'program_cap',
    category: 'platform',
    term: 'Batas Maks. Biaya Program (Cap)',
    shortTag: 'Potongan Marketplace',
    summary:
      'Batas nominal Rupiah tertinggi untuk potongan biaya program per satu pesanan, sangat penting untuk produk berharga tinggi.',
    formulaOrExample:
      'Contoh: Cap Rp60.000 pada tarif 8%. Jika 8% x Harga Dasar = Rp80.000, potongan tetap dibatasi Rp60.000. Isi 0 jika tanpa batas.',
  },
  {
    id: 'biaya_proses',
    category: 'platform',
    term: 'Biaya Proses Pesanan (Rp)',
    shortTag: 'Potongan Marketplace',
    summary:
      'Biaya tetap dalam Rupiah yang dikenakan pada setiap transaksi selesai, berapa pun harga barang yang terjual.',
    formulaOrExample:
      'Contoh: Rp1.250 per pesanan. Pada barang harga Rp25.000, biaya tetap ini setara potongan tambahan 5%.',
  },
  {
    id: 'pph22',
    category: 'platform',
    term: 'PPh Pasal 22 (0,5%)',
    shortTag: 'Potongan Marketplace',
    summary:
      'Pemotongan Pajak Penghasilan Pasal 22 sebesar 0,5% dari harga dasar oleh marketplace sesuai ketentuan pajak toko Anda.',
    formulaOrExample:
      'Aktifkan sakelar PPh 22 jika toko Anda dikenai pemotongan pajak otomatis; biarkan nonaktif jika tidak berlaku.',
  },
  {
    id: 'biaya_kustom',
    category: 'platform',
    term: 'Biaya Tambahan Kustom (% & Rp)',
    shortTag: 'Potongan Marketplace',
    summary:
      'Kolom fleksibel untuk memasukkan potongan lain di luar tarif dasar platform agar simulasi lebih realistis.',
    formulaOrExample:
      'Contoh: Komisi afiliasi kreator 5%, biaya layanan Pre-Order 3%, atau alokasi iklan per unit Rp2.000.',
  },
  {
    id: 'dana_bersih',
    category: 'profit',
    term: 'Dana Bersih Masuk Saldo',
    shortTag: 'Laba & Margin',
    summary:
      'Uang yang benar-benar cair ke saldo penjual di aplikasi marketplace setelah seluruh potongan platform diambil, tetapi sebelum dikurangi modal HPP.',
    formulaOrExample:
      'Rumus: Harga Dasar Kena Biaya - Total Potongan Platform. Contoh: Rp94.000 - Rp14.880 = Rp79.120.',
  },
  {
    id: 'laba_bersih',
    category: 'profit',
    term: 'Laba Bersih (Netto)',
    shortTag: 'Laba & Margin',
    summary:
      'Keuntungan murni per unit yang tersisa setelah Dana Bersih Masuk Saldo dikurangi seluruh modal HPP Anda. Jika bernilai minus, artinya penjualan merugi.',
    formulaOrExample:
      'Rumus: Dana Bersih - Total HPP. Contoh: Rp79.120 - Rp44.000 = Rp35.120 per unit.',
  },
  {
    id: 'margin_bersih',
    category: 'profit',
    term: 'Margin Bersih (%)',
    shortTag: 'Laba & Margin',
    summary:
      'Persentase keuntungan bersih dibandingkan dengan Harga Dasar Kena Biaya. Berguna untuk mengukur kesehatan profitabilitas produk.',
    formulaOrExample:
      'Rumus: (Laba Bersih / Harga Dasar) x 100%. Contoh: (Rp35.120 / Rp94.000) x 100% = 37,36%.',
  },
  {
    id: 'status_margin',
    category: 'profit',
    term: 'Status Margin: Sehat, Tipis, dan Rugi',
    shortTag: 'Laba & Margin',
    summary:
      'Penanda cepat kondisi keuntungan per transaksi agar Anda segera sadar jika harga jual terlalu rendah atau diskon terlalu besar.',
    formulaOrExample:
      'Margin Sehat: >= 10% | Margin Tipis: 0% sampai < 10% (rawan tergerus iklan/retur) | Rugi (Loss Alert): Laba < Rp0.',
  },
  {
    id: 'tarif_efektif',
    category: 'profit',
    term: 'Tarif Efektif (%)',
    shortTag: 'Laba & Margin',
    summary:
      'Persentase gabungan nyata dari seluruh potongan persen ditambah biaya tetap Rupiah jika dibandingkan terhadap harga dasar.',
    formulaOrExample:
      'Contoh: Potongan total Rp14.880 pada harga dasar Rp94.000 menghasilkan Tarif Efektif 15,83%.',
  },
  {
    id: 'mode_cek_profit',
    category: 'workflow',
    term: 'Mode Cek Profit',
    shortTag: 'Cara Menggunakan',
    summary:
      'Gunakan mode ini jika Anda sudah punya rencana harga jual dan ingin memeriksa berapa Laba Bersih, Margin %, serta porsi potongan platformnya.',
    formulaOrExample:
      'Langkah: Isi HPP -> Pilih & sesuaikan preset marketplace -> Pilih tab Cek Profit -> Masukkan Harga Jual dan Diskon toko.',
  },
  {
    id: 'mode_rekomendasi',
    category: 'workflow',
    term: 'Mode Rekomendasi Harga Jual',
    shortTag: 'Cara Menggunakan',
    summary:
      'Gunakan mode ini jika Anda ingin menentukan harga jual minimum dari target untung Rupiah (misal Rp15.000) atau target Margin % (misal 20%).',
    formulaOrExample:
      'Tersedia opsi pembulatan ke atas kelipatan Rp100 atau Rp500 agar harga terlihat rapi dan target laba tidak terpotong.',
  },
  {
    id: 'komparasi_sku',
    category: 'workflow',
    term: 'Komparasi Platform & Daftar SKU Lokal',
    shortTag: 'Cara Menggunakan',
    summary:
      'Netto membandingkan hasil hitungan Anda secara bersamaan di Shopee, Tokopedia/TikTok Shop, dan Preset Kustom, lalu menandai platform paling untung.',
    formulaOrExample:
      'Klik "Simpan ke Daftar SKU" untuk menyimpan di browser (localStorage), atau "Unduh CSV" untuk membuka rekap di Excel/Sheets.',
  },
];
