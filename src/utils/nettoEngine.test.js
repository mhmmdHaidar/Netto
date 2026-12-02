import { describe, expect, it } from 'vitest';
import {
  CALCULATION_MODES,
  MARKETPLACE_PRESETS,
  TARGET_TYPES,
  getPresetById,
} from '../constants/marketplacePresets.js';
import {
  applyPriceRounding,
  calculateProfitCheck,
  calculateTargetPrice,
  calculateTotalHpp,
  classifyMarginStatus,
  compareMarketplaces,
  roundTo2,
  sanitizeNumber,
} from './nettoEngine.js';

describe('sanitizeNumber & helpers', () => {
  it('treats empty, null, undefined, NaN, booleans, and negatives as 0', () => {
    expect(sanitizeNumber('')).toBe(0);
    expect(sanitizeNumber(null)).toBe(0);
    expect(sanitizeNumber(undefined)).toBe(0);
    expect(sanitizeNumber(NaN)).toBe(0);
    expect(sanitizeNumber(Infinity)).toBe(0);
    expect(sanitizeNumber(-5000)).toBe(0);
    expect(sanitizeNumber(true)).toBe(0);
    expect(sanitizeNumber('abc')).toBe(0);
  });

  it('parses valid positive numbers and numeric strings', () => {
    expect(sanitizeNumber(1250)).toBe(1250);
    expect(sanitizeNumber(' 42000 ')).toBe(42000);
    expect(sanitizeNumber('4.5')).toBe(4.5);
  });

  it('rounds to 2 decimal places without -0', () => {
    expect(roundTo2(37.361702)).toBe(37.36);
    expect(roundTo2(-0)).toBe(0);
    expect(Object.is(roundTo2(-0), -0)).toBe(false);
  });

  it('keeps floating-point exact integer divisions stable during rounding', () => {
    // Contoh pembagian float yang rentan menjadi 100000.00000000001
    const noisy = (85000 + 1500) / (1 - 0.135); // 100000.000000000014...
    expect(applyPriceRounding(noisy, '500')).toBe(100000);
    expect(applyPriceRounding(noisy, '100')).toBe(100000);
    expect(applyPriceRounding(noisy, 'none')).toBe(100000);
  });
});

describe('calculateTotalHpp (FR-1)', () => {
  it('sums baseCost, packagingCost, and operationalCost', () => {
    const hpp = calculateTotalHpp({
      baseCost: 42000,
      packagingCost: 1500,
      operationalCost: 500,
    });
    expect(hpp).toEqual({
      baseCost: 42000,
      packagingCost: 1500,
      operationalCost: 500,
      totalHpp: 44000,
    });
  });

  it('handles empty optional fields as 0', () => {
    const hpp = calculateTotalHpp({
      baseCost: '30000',
      packagingCost: '',
      operationalCost: undefined,
    });
    expect(hpp.totalHpp).toBe(30000);
  });
});

describe('calculateProfitCheck (Mode A - FR-3)', () => {
  it('matches exact PRD Section 6 Kaos Cotton Combed 24s example', () => {
    const shopee = getPresetById('shopee_non_mall');
    const result = calculateProfitCheck({
      costs: {
        baseCost: 42000,
        packagingCost: 1500,
        operationalCost: 500,
      },
      marketplaceConfig: shopee,
      sellingPrice: 99000,
      sellerDiscount: 5000,
    });

    expect(result.isValid).toBe(true);
    expect(result.hasSellingPrice).toBe(true);
    expect(result.totalHpp).toBe(44000);
    expect(result.netSellingPrice).toBe(94000);
    expect(result.feeBreakdown.adminFee).toBe(9400);
    expect(result.feeBreakdown.programFee).toBe(4230);
    expect(result.feeBreakdown.programFeeCapApplied).toBe(false);
    expect(result.feeBreakdown.fixedOrderFee).toBe(1250);
    expect(result.totalPlatformFee).toBe(14880);
    expect(result.effectiveFeePercent).toBe(15.83);
    expect(result.netPayout).toBe(79120);
    expect(result.netProfit).toBe(35120);
    expect(result.netMarginPercent).toBe(37.36);
    expect(result.marginStatus.code).toBe('healthy');
    expect(result.chartData).toHaveLength(3);
  });

  it('applies PPh 22 (0.5%) and custom fees (% + fixed) when enabled', () => {
    const shopee = getPresetById('shopee_non_mall');
    const result = calculateProfitCheck({
      costs: { baseCost: 50000 },
      marketplaceConfig: {
        ...shopee,
        includePph22: true,
        customFeePercent: 3,
        customFeeFixed: 1000,
      },
      sellingPrice: 100000,
      sellerDiscount: 0,
    });

    expect(result.feeBreakdown.pph22Fee).toBe(500);
    expect(result.feeBreakdown.customPercentFee).toBe(3000);
    expect(result.feeBreakdown.customFixedFee).toBe(1000);
    // 10000 + 4500 + 500 + 3000 + 1250 + 1000 = 20250
    expect(result.totalPlatformFee).toBe(20250);
    expect(result.netPayout).toBe(79750);
    expect(result.netProfit).toBe(29750);
  });

  it('enforces programFeeCap when > 0 and ignores cap when 0', () => {
    const tiktok = getPresetById('tokopedia_tiktok'); // 9% + 8% (cap 60000) + 1250
    const capped = calculateProfitCheck({
      costs: { baseCost: 700000 },
      marketplaceConfig: tiktok,
      sellingPrice: 1000000,
      sellerDiscount: 0,
    });

    // rawProgramFee = 80000, capped at 60000
    expect(capped.feeBreakdown.rawProgramFee).toBe(80000);
    expect(capped.feeBreakdown.programFee).toBe(60000);
    expect(capped.feeBreakdown.programFeeCapApplied).toBe(true);
    expect(capped.totalPlatformFee).toBe(90000 + 60000 + 1250);

    const uncapped = calculateProfitCheck({
      costs: { baseCost: 700000 },
      marketplaceConfig: { ...tiktok, programFeeCap: 0 },
      sellingPrice: 1000000,
      sellerDiscount: 0,
    });
    expect(uncapped.feeBreakdown.programFee).toBe(80000);
    expect(uncapped.feeBreakdown.programFeeCapApplied).toBe(false);
  });

  it('classifies margin statuses accurately including boundary values and clamps negative chart profit', () => {
    expect(classifyMarginStatus(-1, -1, true).code).toBe('loss');
    expect(classifyMarginStatus(-1500, -5, true).lossAmount).toBe(1500);
    expect(classifyMarginStatus(0, 0, true).code).toBe('thin');
    expect(classifyMarginStatus(999, 9.99, true).code).toBe('thin');
    expect(classifyMarginStatus(10000, 10, true).code).toBe('healthy');

    const lossResult = calculateProfitCheck({
      costs: { baseCost: 85000 },
      marketplaceConfig: getPresetById('shopee_non_mall'),
      sellingPrice: 90000,
      sellerDiscount: 5000,
    });
    expect(lossResult.netProfit).toBeLessThan(0);
    expect(lossResult.marginStatus.code).toBe('loss');
    const netProfitSlice = lossResult.chartData.find((d) => d.id === 'netProfit');
    expect(netProfitSlice.value).toBe(0);
  });

  it('handles sellingPrice = 0 and sellerDiscount >= sellingPrice safely without NaN', () => {
    const emptyPrice = calculateProfitCheck({
      costs: { baseCost: 20000 },
      marketplaceConfig: getPresetById('shopee_non_mall'),
      sellingPrice: 0,
      sellerDiscount: 0,
    });
    expect(emptyPrice.hasSellingPrice).toBe(false);
    expect(emptyPrice.marginStatus.code).toBe('empty');
    expect(emptyPrice.netMarginPercent).toBe(0);
    expect(emptyPrice.chartData).toEqual([]);

    const overDiscount = calculateProfitCheck({
      costs: { baseCost: 20000 },
      marketplaceConfig: getPresetById('shopee_non_mall'),
      sellingPrice: 50000,
      sellerDiscount: 60000,
    });
    expect(overDiscount.discountExceedsPrice).toBe(true);
    expect(overDiscount.netSellingPrice).toBe(0);
    expect(overDiscount.netMarginPercent).toBe(0);
    expect(Number.isNaN(overDiscount.netMarginPercent)).toBe(false);
    expect(overDiscount.netProfit).toBe(-21250);
  });
});

describe('calculateTargetPrice (Mode B - FR-3)', () => {
  it('calculates nominal profit target price across rounding options and guarantees target is met', () => {
    const shopee = getPresetById('shopee_non_mall'); // 14.5% + 1250
    const costs = { baseCost: 42000, packagingCost: 1500, operationalCost: 500 }; // HPP = 44000
    const targetRp = 15000;

    for (const roundingOption of ['none', '100', '500']) {
      const res = calculateTargetPrice({
        costs,
        marketplaceConfig: shopee,
        targetType: TARGET_TYPES.NOMINAL,
        targetValue: targetRp,
        roundingOption,
      });

      expect(res.isValid).toBe(true);
      expect(res.netProfit).toBeGreaterThanOrEqual(targetRp);
      if (roundingOption === '100') {
        expect(res.recommendedSellingPrice % 100).toBe(0);
      }
      if (roundingOption === '500') {
        expect(res.recommendedSellingPrice % 500).toBe(0);
      }
    }
  });

  it('calculates margin % target price and guarantees actual margin >= target', () => {
    const shopee = getPresetById('shopee_non_mall');
    const res = calculateTargetPrice({
      costs: { baseCost: 44000 },
      marketplaceConfig: shopee,
      targetType: TARGET_TYPES.MARGIN,
      targetValue: 20,
      roundingOption: '500',
    });

    expect(res.isValid).toBe(true);
    // (44000 + 1250) / (1 - 0.145 - 0.20) = 45250 / 0.655 = 69083.97 -> ceil 500 = 69500
    expect(res.recommendedSellingPrice).toBe(69500);
    expect(res.netMarginPercent).toBeGreaterThanOrEqual(20);
  });

  it('handles piecewise programFeeCap accurately on high-HPP items', () => {
    const tiktok = getPresetById('tokopedia_tiktok'); // 9% + 8% (cap 60000) + 1250
    const costs = { baseCost: 900000 };
    const targetRp = 150000;

    const res = calculateTargetPrice({
      costs,
      marketplaceConfig: tiktok,
      targetType: TARGET_TYPES.NOMINAL,
      targetValue: targetRp,
      roundingOption: 'none',
    });

    // Tanpa cap: (900000 + 1250 + 150000) / (1 - 0.17) = 1266566.26
    // Dengan cap Rp60.000: (900000 + 1250 + 60000 + 150000) / (1 - 0.09) = 1221153.85 -> 1221154
    expect(res.isValid).toBe(true);
    expect(res.feeBreakdown.programFeeCapApplied).toBe(true);
    expect(res.feeBreakdown.programFee).toBe(60000);
    expect(res.recommendedSellingPrice).toBeLessThan(1266566);
    expect(res.netProfit).toBeGreaterThanOrEqual(targetRp);
  });

  it('returns structured error instead of NaN or Infinity when fee + margin >= 100%', () => {
    const res = calculateTargetPrice({
      costs: { baseCost: 50000 },
      marketplaceConfig: {
        adminFeePercent: 60,
        programFeePercent: 25,
        fixedOrderFee: 1250,
      },
      targetType: TARGET_TYPES.MARGIN,
      targetValue: 15, // 60 + 25 + 15 = 100%
    });

    expect(res.isValid).toBe(false);
    expect(res.errorCode).toBe('INVALID_MARGIN_COMBINATION');
    expect(res.errorMessage).toContain('100%');
    expect(res.recommendedSellingPrice).toBeUndefined();

    const nominalInvalid = calculateTargetPrice({
      costs: { baseCost: 50000 },
      marketplaceConfig: {
        adminFeePercent: 80,
        programFeePercent: 25,
      },
      targetType: TARGET_TYPES.NOMINAL,
      targetValue: 10000,
    });
    expect(nominalInvalid.isValid).toBe(false);
    expect(nominalInvalid.errorCode).toBe('INVALID_FEE_COMBINATION');
  });
});

describe('compareMarketplaces (FR-4)', () => {
  it('compares all presets in profit_check mode and marks highest netProfit as best', () => {
    const comparison = compareMarketplaces({
      costs: { baseCost: 42000, packagingCost: 1500, operationalCost: 500 },
      mode: CALCULATION_MODES.PROFIT_CHECK,
      sellingPrice: 99000,
      sellerDiscount: 5000,
      presets: MARKETPLACE_PRESETS,
    });

    expect(comparison).toHaveLength(3);
    const best = comparison.find((item) => item.isBest);
    // Custom (10% total) > Shopee (14.5% total) > Tokopedia/TikTok (17% total)
    expect(best.presetId).toBe('custom');
    expect(comparison.filter((item) => item.isBest)).toHaveLength(1);
  });

  it('compares all presets in target_price mode and marks lowest recommendedSellingPrice as best', () => {
    const comparison = compareMarketplaces({
      costs: { baseCost: 44000 },
      mode: CALCULATION_MODES.TARGET_PRICE,
      targetType: TARGET_TYPES.NOMINAL,
      targetValue: 15000,
      roundingOption: '500',
      presets: MARKETPLACE_PRESETS,
    });

    expect(comparison).toHaveLength(3);
    const best = comparison.find((item) => item.isBest);
    expect(best.presetId).toBe('custom');
    expect(comparison.filter((item) => item.isBest)).toHaveLength(1);
  });
});
