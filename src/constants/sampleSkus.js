/**
 * 3 data contoh SKU realistis (Sample Presets) untuk demo cepat fitur Netto (FR-5).
 * Mencakup kondisi Margin Sehat, Margin Tipis, dan Rugi (Loss Alert).
 */

import {
  CALCULATION_MODES,
  TARGET_TYPES,
  getPresetById,
} from '../constants/marketplacePresets.js';
import { calculateProfitCheck } from '../utils/nettoEngine.js';

function buildSampleRecord({
  id,
  productName,
  createdAt,
  costs,
  presetId,
  marketplaceOverrides = {},
  sellingPrice,
  sellerDiscount,
}) {
  const basePreset = getPresetById(presetId);
  const marketplaceConfig = {
    presetId: basePreset.id,
    platformName: basePreset.platformName,
    adminFeePercent: basePreset.adminFeePercent,
    programFeePercent: basePreset.programFeePercent,
    programFeeCap: basePreset.programFeeCap,
    fixedOrderFee: basePreset.fixedOrderFee,
    includePph22: basePreset.includePph22,
    customFeePercent: basePreset.customFeePercent,
    customFeeFixed: basePreset.customFeeFixed,
    ...marketplaceOverrides,
  };

  const sim = calculateProfitCheck({
    costs,
    marketplaceConfig,
    sellingPrice,
    sellerDiscount,
  });

  return {
    id,
    productName,
    createdAt,
    updatedAt: createdAt,
    costs: {
      baseCost: sim.costs.baseCost,
      packagingCost: sim.costs.packagingCost,
      operationalCost: sim.costs.operationalCost,
      totalHpp: sim.totalHpp,
    },
    marketplaceConfig,
    pricing: {
      mode: CALCULATION_MODES.PROFIT_CHECK,
      sellingPrice: sim.sellingPrice,
      sellerDiscount: sim.sellerDiscount,
      targetType: TARGET_TYPES.NOMINAL,
      targetValue: 0,
      roundingOption: 'none',
      totalPlatformFee: sim.totalPlatformFee,
      netProfit: sim.netProfit,
      netMarginPercent: sim.netMarginPercent,
    },
  };
}

/**
 * Mengembalikan 3 sampel SKU realistis dengan angka terhitung presisi dari engine.
 * @returns {Array<object>}
 */
export function createSampleSkuRecords() {
  return [
    buildSampleRecord({
      id: 'netto_sample_kaos',
      productName: 'Kaos Oversize Cotton Combed 24s',
      createdAt: '2026-12-01T14:30:00Z',
      costs: {
        baseCost: 42000,
        packagingCost: 1500,
        operationalCost: 500,
      },
      presetId: 'shopee_non_mall',
      marketplaceOverrides: { includePph22: false },
      sellingPrice: 99000,
      sellerDiscount: 5000,
    }),
    buildSampleRecord({
      id: 'netto_sample_aksesoris',
      productName: 'Aksesoris HP: Kabel Data Fast Charging 1m',
      createdAt: '2026-12-01T14:35:00Z',
      costs: {
        baseCost: 16000,
        packagingCost: 1500,
        operationalCost: 1000,
      },
      presetId: 'tokopedia_tiktok',
      marketplaceOverrides: { includePph22: false },
      sellingPrice: 25500,
      sellerDiscount: 0,
    }),
    buildSampleRecord({
      id: 'netto_sample_kopi',
      productName: 'Kopi Bubuk Arabika Gayo 250g',
      createdAt: '2026-12-01T14:40:00Z',
      costs: {
        baseCost: 45000,
        packagingCost: 5000,
        operationalCost: 2000,
      },
      presetId: 'shopee_non_mall',
      marketplaceOverrides: { includePph22: true },
      sellingPrice: 64000,
      sellerDiscount: 5000,
    }),
  ];
}
