/**
 * Konstanta tarif pajak, ambang margin, mode kalkulasi, dan preset marketplace (2026).
 */

export const PPH22_RATE_PERCENT = 0.5;

export const MARGIN_THRESHOLDS = {
  THIN_MAX_PERCENT: 10,
};

export const CALCULATION_MODES = {
  PROFIT_CHECK: 'profit_check',
  TARGET_PRICE: 'target_price',
};

export const TARGET_TYPES = {
  NOMINAL: 'nominal',
  MARGIN: 'margin',
};

export const ROUNDING_OPTIONS = [
  { id: 'none', label: 'Tanpa pembulatan', step: 0 },
  { id: '100', label: 'Kelipatan Rp100', step: 100 },
  { id: '500', label: 'Kelipatan Rp500', step: 500 },
];

export const DEFAULT_PRESET_ID = 'shopee_non_mall';

export const MARKETPLACE_PRESETS = [
  {
    id: 'shopee_non_mall',
    platformName: 'Shopee (Non-Mall)',
    shortName: 'Shopee',
    adminFeePercent: 10.0,
    adminFeeLabel: 'Kategori Fashion/FMCG',
    programFeePercent: 4.5,
    programFeeLabel: 'Promo XTRA',
    programFeeCap: 60000,
    fixedOrderFee: 1250,
    includePph22: false,
    customFeePercent: 0,
    customFeeFixed: 0,
    isCustom: false,
  },
  {
    id: 'tokopedia_tiktok',
    platformName: 'Tokopedia & TikTok Shop',
    shortName: 'Tokopedia / TikTok',
    adminFeePercent: 9.0,
    adminFeeLabel: 'Komisi Platform',
    programFeePercent: 8.0,
    programFeeLabel: 'Komisi Dinamis',
    programFeeCap: 60000,
    fixedOrderFee: 1250,
    includePph22: false,
    customFeePercent: 0,
    customFeeFixed: 0,
    isCustom: false,
  },
  {
    id: 'custom',
    platformName: 'Preset Kustom',
    shortName: 'Kustom',
    adminFeePercent: 8.0,
    adminFeeLabel: 'Komisi Dasar',
    programFeePercent: 2.0,
    programFeeLabel: 'Biaya Program',
    programFeeCap: 0,
    fixedOrderFee: 1250,
    includePph22: false,
    customFeePercent: 0,
    customFeeFixed: 0,
    isCustom: true,
  },
];

/**
 * Mengembalikan salinan baru preset marketplace berdasarkan ID.
 * Jatuh kembali ke preset default jika ID tidak ditemukan.
 * @param {string} presetId
 * @returns {object}
 */
export function getPresetById(presetId) {
  const found = MARKETPLACE_PRESETS.find((preset) => preset.id === presetId);
  const fallback = MARKETPLACE_PRESETS.find((preset) => preset.id === DEFAULT_PRESET_ID) || MARKETPLACE_PRESETS[0];
  return { ...(found || fallback) };
}
