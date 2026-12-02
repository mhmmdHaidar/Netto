/**
 * Engine kalkulasi finansial murni (100% pure functions) untuk Netto.
 * Tidak bergantung pada React, DOM, atau state eksternal.
 */

import {
  CALCULATION_MODES,
  MARGIN_THRESHOLDS,
  MARKETPLACE_PRESETS,
  PPH22_RATE_PERCENT,
  TARGET_TYPES,
} from '../constants/marketplacePresets.js';

const ZERO_BREAKDOWN = Object.freeze({
  adminFee: 0,
  programFee: 0,
  rawProgramFee: 0,
  programFeeCapApplied: false,
  pph22Fee: 0,
  customPercentFee: 0,
  fixedOrderFee: 0,
  customFixedFee: 0,
});

/**
 * Menormalkan input angka agar nilai kosong, non-numerik, Infinity, atau negatif menjadi 0.
 * @param {unknown} value
 * @returns {number}
 */
export function sanitizeNumber(value) {
  if (value === '' || value === null || value === undefined || typeof value === 'boolean') {
    return 0;
  }
  const parsed = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }
  return parsed;
}

/**
 * Membulatkan angka desimal ke 2 angka di belakang koma dan menormalkan -0 menjadi 0.
 * @param {number} value
 * @returns {number}
 */
export function roundTo2(value) {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Menghitung total HPP per unit dari komponen modal.
 * @param {object} costs
 * @returns {{ baseCost: number, packagingCost: number, operationalCost: number, totalHpp: number }}
 */
export function calculateTotalHpp(costs = {}) {
  const baseCost = Math.round(sanitizeNumber(costs.baseCost));
  const packagingCost = Math.round(sanitizeNumber(costs.packagingCost));
  const operationalCost = Math.round(sanitizeNumber(costs.operationalCost));
  return {
    baseCost,
    packagingCost,
    operationalCost,
    totalHpp: baseCost + packagingCost + operationalCost,
  };
}

/**
 * Mengklasifikasikan status kesehatan margin transaksi.
 * @param {number} netProfit
 * @param {number} netMarginPercent
 * @param {boolean} hasSellingPrice
 * @returns {{ code: 'empty'|'loss'|'thin'|'healthy', label: string, severity: 'neutral'|'error'|'warning'|'success', lossAmount: number }}
 */
export function classifyMarginStatus(netProfit, netMarginPercent, hasSellingPrice = true) {
  if (!hasSellingPrice) {
    return {
      code: 'empty',
      label: 'Belum dihitung',
      severity: 'neutral',
      lossAmount: 0,
    };
  }
  if (netProfit < 0) {
    return {
      code: 'loss',
      label: 'Rugi (Loss Alert)',
      severity: 'error',
      lossAmount: Math.abs(netProfit),
    };
  }
  if (netMarginPercent < MARGIN_THRESHOLDS.THIN_MAX_PERCENT) {
    return {
      code: 'thin',
      label: 'Margin Tipis',
      severity: 'warning',
      lossAmount: 0,
    };
  }
  return {
    code: 'healthy',
    label: 'Margin Sehat',
    severity: 'success',
    lossAmount: 0,
  };
}

/**
 * Membulatkan harga jual ke atas sesuai opsi pembulatan agar target laba tidak terpotong.
 * @param {number} rawPrice
 * @param {'none'|'100'|'500'|number} roundingOption
 * @returns {number}
 */
export function applyPriceRounding(rawPrice, roundingOption = 'none') {
  const cleanPrice = sanitizeNumber(rawPrice);
  if (cleanPrice === 0) {
    return 0;
  }
  const normalized = Math.round(cleanPrice * 1e6) / 1e6;
  let step = 0;
  if (roundingOption === '100' || roundingOption === 100) {
    step = 100;
  } else if (roundingOption === '500' || roundingOption === 500) {
    step = 500;
  }

  if (step > 0) {
    return Math.ceil(normalized / step) * step;
  }
  return Math.ceil(normalized);
}

function sanitizeMarketplaceConfig(config = {}) {
  return {
    adminFeePercent: sanitizeNumber(config.adminFeePercent),
    programFeePercent: sanitizeNumber(config.programFeePercent),
    programFeeCap: Math.round(sanitizeNumber(config.programFeeCap)),
    fixedOrderFee: Math.round(sanitizeNumber(config.fixedOrderFee)),
    includePph22: Boolean(config.includePph22),
    customFeePercent: sanitizeNumber(config.customFeePercent),
    customFeeFixed: Math.round(sanitizeNumber(config.customFeeFixed)),
  };
}

function buildChartData(totalHpp, totalPlatformFee, netProfit, netSellingPrice) {
  const profitForChart = Math.max(0, netProfit);
  const shareOf = (amount) => (netSellingPrice > 0 ? roundTo2((amount / netSellingPrice) * 100) : 0);

  return [
    {
      id: 'hpp',
      label: 'Total HPP',
      value: totalHpp,
      sharePercent: shareOf(totalHpp),
    },
    {
      id: 'platformFee',
      label: 'Biaya Marketplace',
      value: totalPlatformFee,
      sharePercent: shareOf(totalPlatformFee),
    },
    {
      id: 'netProfit',
      label: 'Laba Bersih',
      value: profitForChart,
      sharePercent: shareOf(profitForChart),
    },
  ];
}

/**
 * Mode A: Menghitung laba bersih, margin bersih, dan rincian potongan dari harga jual.
 * @param {object} params
 * @returns {object}
 */
export function calculateProfitCheck({
  costs = {},
  marketplaceConfig = {},
  sellingPrice = 0,
  sellerDiscount = 0,
} = {}) {
  const hpp = calculateTotalHpp(costs);
  const config = sanitizeMarketplaceConfig(marketplaceConfig);
  const cleanSellingPrice = Math.round(sanitizeNumber(sellingPrice));
  const cleanDiscount = Math.round(sanitizeNumber(sellerDiscount));
  const hasSellingPrice = cleanSellingPrice > 0;
  const discountExceedsPrice = hasSellingPrice && cleanDiscount >= cleanSellingPrice;
  const netSellingPrice = Math.max(0, cleanSellingPrice - cleanDiscount);

  if (!hasSellingPrice) {
    return {
      isValid: true,
      mode: CALCULATION_MODES.PROFIT_CHECK,
      hasSellingPrice: false,
      discountExceedsPrice: false,
      totalHpp: hpp.totalHpp,
      costs: hpp,
      sellingPrice: 0,
      sellerDiscount: cleanDiscount,
      netSellingPrice: 0,
      feeBreakdown: { ...ZERO_BREAKDOWN },
      totalPlatformFee: 0,
      effectiveFeePercent: 0,
      netPayout: 0,
      netProfit: 0,
      netMarginPercent: 0,
      marginStatus: classifyMarginStatus(0, 0, false),
      chartData: [],
    };
  }

  const adminFee = Math.round(netSellingPrice * (config.adminFeePercent / 100));
  const rawProgramFee = Math.round(netSellingPrice * (config.programFeePercent / 100));
  const programFeeCapApplied = config.programFeeCap > 0 && rawProgramFee > config.programFeeCap;
  const programFee = programFeeCapApplied ? config.programFeeCap : rawProgramFee;
  const pph22Fee = config.includePph22
    ? Math.round(netSellingPrice * (PPH22_RATE_PERCENT / 100))
    : 0;
  const customPercentFee = Math.round(netSellingPrice * (config.customFeePercent / 100));
  const fixedOrderFeeAmt = config.fixedOrderFee;
  const customFixedFeeAmt = config.customFeeFixed;

  const totalPlatformFee =
    adminFee +
    programFee +
    pph22Fee +
    customPercentFee +
    fixedOrderFeeAmt +
    customFixedFeeAmt;

  const effectiveFeePercent =
    netSellingPrice > 0 ? roundTo2((totalPlatformFee / netSellingPrice) * 100) : 0;
  const netPayout = netSellingPrice - totalPlatformFee;
  const netProfit = netPayout - hpp.totalHpp;
  const netMarginPercent =
    netSellingPrice > 0 ? roundTo2((netProfit / netSellingPrice) * 100) : 0;
  const marginStatus = classifyMarginStatus(netProfit, netMarginPercent, true);

  return {
    isValid: true,
    mode: CALCULATION_MODES.PROFIT_CHECK,
    hasSellingPrice: true,
    discountExceedsPrice,
    totalHpp: hpp.totalHpp,
    costs: hpp,
    sellingPrice: cleanSellingPrice,
    sellerDiscount: cleanDiscount,
    netSellingPrice,
    feeBreakdown: {
      adminFee,
      programFee,
      rawProgramFee,
      programFeeCapApplied,
      pph22Fee,
      customPercentFee,
      fixedOrderFee: fixedOrderFeeAmt,
      customFixedFee: customFixedFeeAmt,
    },
    totalPlatformFee,
    effectiveFeePercent,
    netPayout,
    netProfit,
    netMarginPercent,
    marginStatus,
    chartData: buildChartData(hpp.totalHpp, totalPlatformFee, netProfit, netSellingPrice),
  };
}

/**
 * Mode B: Menghitung rekomendasi harga jual minimum berdasarkan target laba Rp atau margin %.
 * Memperhitungkan plafon biaya program (programFeeCap) secara piecewise serta pembulatan ke atas.
 * @param {object} params
 * @returns {object}
 */
export function calculateTargetPrice({
  costs = {},
  marketplaceConfig = {},
  targetType = TARGET_TYPES.NOMINAL,
  targetValue = 0,
  roundingOption = 'none',
} = {}) {
  const hpp = calculateTotalHpp(costs);
  const config = sanitizeMarketplaceConfig(marketplaceConfig);
  const cleanTarget = sanitizeNumber(targetValue);
  const normalizedTargetType =
    targetType === TARGET_TYPES.MARGIN ? TARGET_TYPES.MARGIN : TARGET_TYPES.NOMINAL;

  const pph22Percent = config.includePph22 ? PPH22_RATE_PERCENT : 0;
  const nonCapPercent = config.adminFeePercent + pph22Percent + config.customFeePercent;
  const totalPercent = nonCapPercent + config.programFeePercent;

  const nonCapRate = nonCapPercent / 100;
  const programRate = config.programFeePercent / 100;
  const totalRate = totalPercent / 100;
  const fixedTotal = config.fixedOrderFee + config.customFeeFixed;

  let targetMarginRate = 0;
  if (normalizedTargetType === TARGET_TYPES.MARGIN) {
    targetMarginRate = cleanTarget / 100;
    if (totalRate + targetMarginRate >= 1 - 1e-12) {
      return {
        isValid: false,
        mode: CALCULATION_MODES.TARGET_PRICE,
        targetType: normalizedTargetType,
        targetValue: cleanTarget,
        roundingOption,
        totalHpp: hpp.totalHpp,
        costs: hpp,
        errorCode: 'INVALID_MARGIN_COMBINATION',
        errorMessage:
          'Kombinasi potongan platform dan target margin melebihi 100%, harga jual tidak dapat dihitung',
      };
    }
  } else if (totalRate >= 1 - 1e-12) {
    return {
      isValid: false,
      mode: CALCULATION_MODES.TARGET_PRICE,
      targetType: normalizedTargetType,
      targetValue: cleanTarget,
      roundingOption,
      totalHpp: hpp.totalHpp,
      costs: hpp,
      errorCode: 'INVALID_FEE_COMBINATION',
      errorMessage:
        'Kombinasi potongan platform mencapai atau melebihi 100%, harga jual tidak dapat dihitung',
    };
  }

  const rawUncapped =
    normalizedTargetType === TARGET_TYPES.MARGIN
      ? (hpp.totalHpp + fixedTotal) / (1 - totalRate - targetMarginRate)
      : (hpp.totalHpp + fixedTotal + cleanTarget) / (1 - totalRate);

  let rawRecommendedPrice = rawUncapped;
  if (
    config.programFeeCap > 0 &&
    programRate > 0 &&
    rawUncapped * programRate > config.programFeeCap
  ) {
    const rawCapped =
      normalizedTargetType === TARGET_TYPES.MARGIN
        ? (hpp.totalHpp + fixedTotal + config.programFeeCap) / (1 - nonCapRate - targetMarginRate)
        : (hpp.totalHpp + fixedTotal + config.programFeeCap + cleanTarget) / (1 - nonCapRate);

    if (rawCapped * programRate >= config.programFeeCap) {
      rawRecommendedPrice = rawCapped;
    }
  }

  const recommendedSellingPrice = applyPriceRounding(rawRecommendedPrice, roundingOption);
  const simulation = calculateProfitCheck({
    costs: hpp,
    marketplaceConfig: config,
    sellingPrice: recommendedSellingPrice,
    sellerDiscount: 0,
  });

  return {
    ...simulation,
    isValid: true,
    mode: CALCULATION_MODES.TARGET_PRICE,
    targetType: normalizedTargetType,
    targetValue: cleanTarget,
    roundingOption,
    rawRecommendedPrice: roundTo2(rawRecommendedPrice),
    recommendedSellingPrice,
  };
}

/**
 * FR-4: Membandingkan profitabilitas atau harga rekomendasi lintas preset marketplace.
 * @param {object} params
 * @returns {Array<object>}
 */
export function compareMarketplaces({
  costs = {},
  mode = CALCULATION_MODES.PROFIT_CHECK,
  sellingPrice = 0,
  sellerDiscount = 0,
  targetType = TARGET_TYPES.NOMINAL,
  targetValue = 0,
  roundingOption = 'none',
  presets = MARKETPLACE_PRESETS,
} = {}) {
  const entries = presets.map((preset) => {
    const result =
      mode === CALCULATION_MODES.TARGET_PRICE
        ? calculateTargetPrice({
            costs,
            marketplaceConfig: preset,
            targetType,
            targetValue,
            roundingOption,
          })
        : calculateProfitCheck({
            costs,
            marketplaceConfig: preset,
            sellingPrice,
            sellerDiscount,
          });

    return {
      presetId: preset.id,
      platformName: preset.platformName,
      shortName: preset.shortName,
      isCustom: Boolean(preset.isCustom),
      config: { ...preset },
      result,
      isBest: false,
    };
  });

  if (mode === CALCULATION_MODES.TARGET_PRICE) {
    const validCandidates = entries.filter(
      (entry) => entry.result.isValid && entry.result.recommendedSellingPrice > 0,
    );
    if (validCandidates.length > 0) {
      const lowestPrice = Math.min(
        ...validCandidates.map((entry) => entry.result.recommendedSellingPrice),
      );
      const bestEntry = validCandidates.find(
        (entry) => entry.result.recommendedSellingPrice === lowestPrice,
      );
      if (bestEntry) {
        bestEntry.isBest = true;
      }
    }
  } else {
    const validCandidates = entries.filter(
      (entry) => entry.result.isValid && entry.result.hasSellingPrice,
    );
    if (validCandidates.length > 0) {
      const highestProfit = Math.max(
        ...validCandidates.map((entry) => entry.result.netProfit),
      );
      const bestEntry = validCandidates.find(
        (entry) => entry.result.netProfit === highestProfit,
      );
      if (bestEntry) {
        bestEntry.isBest = true;
      }
    }
  }

  return entries;
}
