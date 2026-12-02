/**
 * Utilitas ekspor rincian kalkulasi ke format teks WhatsApp dan rekap CSV.
 */

import { CALCULATION_MODES } from '../constants/marketplacePresets.js';
import { formatDateTime, formatPercent, formatRupiah } from './formatters.js';

export const CSV_FILENAME = 'netto-rekap-sku.csv';

const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

/**
 * Menyusun ringkasan teks rapi siap tempel ke WhatsApp atau catatan.
 * @param {object} params
 * @returns {string}
 */
export function formatWhatsAppSummary({
  productName = '',
  marketplaceConfig = {},
  calculationResult = null,
} = {}) {
  const titleName =
    typeof productName === 'string' && productName.trim() !== ''
      ? productName.trim()
      : 'Simulasi Produk';
  const platformName = marketplaceConfig.platformName || 'Marketplace';

  if (!calculationResult || calculationResult.isValid === false) {
    const reason =
      calculationResult?.errorMessage ||
      'Perhitungan belum valid untuk diekspor.';
    return [
      '*RINGKASAN HITUNGAN NETTO*',
      `Produk: ${titleName}`,
      `Platform: ${platformName}`,
      `Keterangan: ${reason}`,
    ].join('\n');
  }

  const isTargetMode = calculationResult.mode === CALCULATION_MODES.TARGET_PRICE;
  const activePrice = isTargetMode
    ? calculationResult.recommendedSellingPrice
    : calculationResult.sellingPrice;

  if (!activePrice || activePrice <= 0) {
    return [
      '*RINGKASAN HITUNGAN NETTO*',
      `Produk: ${titleName}`,
      `Platform: ${platformName}`,
      'Keterangan: Masukkan harga jual atau target laba terlebih dahulu.',
    ].join('\n');
  }

  const { costs, feeBreakdown, totalPlatformFee, effectiveFeePercent } = calculationResult;
  const lines = [
    '*RINGKASAN HITUNGAN NETTO*',
    `Produk: ${titleName}`,
    `Platform: ${platformName}`,
    `Mode: ${isTargetMode ? 'Rekomendasi Harga Jual' : 'Cek Profit'}`,
    '',
    isTargetMode
      ? `Rekomendasi Harga Jual: ${formatRupiah(activePrice)}`
      : `Harga Jual: ${formatRupiah(activePrice)}`,
  ];

  if (!isTargetMode && calculationResult.sellerDiscount > 0) {
    lines.push(`Diskon Penjual: -${formatRupiah(calculationResult.sellerDiscount)}`);
    lines.push(`Harga Dasar Kena Biaya: ${formatRupiah(calculationResult.netSellingPrice)}`);
  }

  lines.push(
    '',
    `Total HPP: ${formatRupiah(calculationResult.totalHpp)}`,
    `- Harga Beli: ${formatRupiah(costs.baseCost)}`,
    `- Kemasan: ${formatRupiah(costs.packagingCost)}`,
    `- Operasional: ${formatRupiah(costs.operationalCost)}`,
    '',
    `Total Potongan Platform: ${formatRupiah(totalPlatformFee)} (${formatPercent(effectiveFeePercent)})`,
    `- Admin Dasar: ${formatRupiah(feeBreakdown.adminFee)}`,
    `- Biaya Program: ${formatRupiah(feeBreakdown.programFee)}${feeBreakdown.programFeeCapApplied ? ' (maks. cap)' : ''}`,
    `- Biaya Proses Pesanan: ${formatRupiah(feeBreakdown.fixedOrderFee)}`,
  );

  if (marketplaceConfig.includePph22 || feeBreakdown.pph22Fee > 0) {
    lines.push(`- PPh Pasal 22 (0,5%): ${formatRupiah(feeBreakdown.pph22Fee)}`);
  }
  if (feeBreakdown.customPercentFee > 0 || feeBreakdown.customFixedFee > 0) {
    const customTotal = feeBreakdown.customPercentFee + feeBreakdown.customFixedFee;
    lines.push(`- Biaya Kustom: ${formatRupiah(customTotal)}`);
  }

  lines.push(
    '',
    `Dana Bersih Masuk Saldo: ${formatRupiah(calculationResult.netPayout)}`,
    `*Laba Bersih: ${formatRupiah(calculationResult.netProfit)}*`,
    `*Margin Bersih: ${formatPercent(calculationResult.netMarginPercent)}*`,
    `*Status: ${calculationResult.marginStatus.label}*`,
  );

  return lines.join('\n');
}

/**
 * Menyalin teks ke clipboard dengan fallback textarea jika Clipboard API tidak tersedia.
 * @param {string} text
 * @returns {Promise<{ ok: boolean, method: 'clipboard'|'execCommand'|'none' }>}
 */
export async function copyTextToClipboard(text) {
  if (typeof text !== 'string' || text.length === 0) {
    return { ok: false, method: 'none' };
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return { ok: true, method: 'clipboard' };
    }
  } catch {
    // Lanjut ke fallback DOM jika permission clipboard ditolak
  }

  if (typeof document !== 'undefined' && document.body) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied ? { ok: true, method: 'execCommand' } : { ok: false, method: 'none' };
    } catch {
      document.body.removeChild(textarea);
      return { ok: false, method: 'none' };
    }
  }

  return { ok: false, method: 'none' };
}

/**
 * Mengamankan isi sel CSV dari koma, tanda kutip, baris baru, dan CSV formula injection.
 * Angka tetap dipertahankan sebagai nilai numerik murni untuk spreadsheet.
 * @param {string|number|null|undefined} value
 * @returns {string}
 */
export function escapeCsvCell(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  if (value === null || value === undefined) {
    return '';
  }

  let str = String(value);
  if (FORMULA_PREFIX_REGEX.test(str)) {
    str = `'${str}`;
  }

  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Menghasilkan konten string CSV lengkap dengan UTF-8 BOM untuk daftar SKU tersimpan.
 * @param {Array<object>} skuList
 * @returns {string}
 */
export function generateSkuCsvContent(skuList) {
  const headers = [
    'ID SKU',
    'Nama Produk',
    'Platform',
    'Mode',
    'Harga Beli (Rp)',
    'Biaya Kemasan (Rp)',
    'Biaya Operasional (Rp)',
    'Total HPP (Rp)',
    'Harga Jual (Rp)',
    'Diskon Penjual (Rp)',
    'Biaya Admin (%)',
    'Biaya Program (%)',
    'Cap Program (Rp)',
    'Biaya Proses (Rp)',
    'PPh 22',
    'Biaya Kustom (%)',
    'Biaya Kustom Tetap (Rp)',
    'Total Potongan (Rp)',
    'Laba Bersih (Rp)',
    'Margin Bersih (%)',
    'Tanggal Disimpan',
  ];

  const rows = (Array.isArray(skuList) ? skuList : []).map((sku) => {
    const costs = sku.costs || {};
    const mp = sku.marketplaceConfig || {};
    const pricing = sku.pricing || {};
    const modeLabel =
      pricing.mode === CALCULATION_MODES.TARGET_PRICE
        ? 'Rekomendasi Harga Jual'
        : 'Cek Profit';

    return [
      sku.id || '',
      sku.productName || '',
      mp.platformName || '',
      modeLabel,
      costs.baseCost ?? 0,
      costs.packagingCost ?? 0,
      costs.operationalCost ?? 0,
      costs.totalHpp ?? 0,
      pricing.sellingPrice ?? 0,
      pricing.sellerDiscount ?? 0,
      mp.adminFeePercent ?? 0,
      mp.programFeePercent ?? 0,
      mp.programFeeCap ?? 0,
      mp.fixedOrderFee ?? 0,
      mp.includePph22 ? 'Aktif (0,5%)' : 'Nonaktif',
      mp.customFeePercent ?? 0,
      mp.customFeeFixed ?? 0,
      pricing.totalPlatformFee ?? 0,
      pricing.netProfit ?? 0,
      pricing.netMarginPercent ?? 0,
      formatDateTime(sku.updatedAt || sku.createdAt),
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return `\uFEFF${headers.map(escapeCsvCell).join(',')}\n${rows.join('\n')}`;
}

/**
 * Memicu unduhan file CSV di browser untuk daftar SKU tersimpan.
 * @param {Array<object>} skuList
 * @param {string} filename
 * @returns {{ ok: boolean, reason?: string, filename?: string, rowCount?: number }}
 */
export function downloadSkuCsv(skuList, filename = CSV_FILENAME) {
  if (!Array.isArray(skuList) || skuList.length === 0) {
    return { ok: false, reason: 'EMPTY_LIST' };
  }
  if (typeof document === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) {
    return { ok: false, reason: 'UNAVAILABLE' };
  }

  const csvContent = generateSkuCsvContent(skuList);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return {
    ok: true,
    filename,
    rowCount: skuList.length,
  };
}
