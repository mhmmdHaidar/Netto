/**
 * Custom hook reaktif untuk mengelola seluruh state kalkulator Netto,
 * komparasi lintas marketplace, persistensi localStorage, dan aksi ekspor.
 */

import { useCallback, useMemo, useState } from 'react';
import {
  CALCULATION_MODES,
  DEFAULT_PRESET_ID,
  MARKETPLACE_PRESETS,
  TARGET_TYPES,
  getPresetById,
} from '../constants/marketplacePresets.js';
import { createSampleSkuRecords } from '../constants/sampleSkus.js';
import {
  copyTextToClipboard,
  downloadSkuCsv,
  formatWhatsAppSummary,
} from '../utils/exportUtils.js';
import {
  calculateProfitCheck,
  calculateTargetPrice,
  calculateTotalHpp,
  compareMarketplaces,
  sanitizeNumber,
} from '../utils/nettoEngine.js';
import {
  clearSkuList,
  deleteSkuItem,
  generateSkuId,
  loadSkuList,
  mergeSampleSkus,
  upsertSkuItem,
} from '../utils/storage.js';

function createInitialPresetMap() {
  const map = {};
  for (const preset of MARKETPLACE_PRESETS) {
    map[preset.id] = { ...preset };
  }
  return map;
}

function toInputString(num) {
  const clean = sanitizeNumber(num);
  return clean > 0 ? String(clean) : '';
}

export function useNettoCalculator() {
  const [editingSkuId, setEditingSkuId] = useState(null);
  const [productName, setProductName] = useState('');
  const [costs, setCosts] = useState({
    baseCost: '',
    packagingCost: '',
    operationalCost: '',
  });
  const [activePresetId, setActivePresetId] = useState(DEFAULT_PRESET_ID);
  const [presetConfigs, setPresetConfigs] = useState(createInitialPresetMap);
  const [mode, setMode] = useState(CALCULATION_MODES.PROFIT_CHECK);
  const [sellingPrice, setSellingPrice] = useState('');
  const [sellerDiscount, setSellerDiscount] = useState('');
  const [targetType, setTargetType] = useState(TARGET_TYPES.NOMINAL);
  const [targetValue, setTargetValue] = useState('');
  const [roundingOption, setRoundingOption] = useState('none');
  const [savedSkus, setSavedSkus] = useState(() => loadSkuList());

  const activeMarketplaceConfig = useMemo(
    () => presetConfigs[activePresetId] || presetConfigs[DEFAULT_PRESET_ID],
    [presetConfigs, activePresetId],
  );

  const hppSummary = useMemo(() => calculateTotalHpp(costs), [costs]);

  const calculationResult = useMemo(() => {
    if (mode === CALCULATION_MODES.TARGET_PRICE) {
      return calculateTargetPrice({
        costs,
        marketplaceConfig: activeMarketplaceConfig,
        targetType,
        targetValue,
        roundingOption,
      });
    }
    return calculateProfitCheck({
      costs,
      marketplaceConfig: activeMarketplaceConfig,
      sellingPrice,
      sellerDiscount,
    });
  }, [
    mode,
    costs,
    activeMarketplaceConfig,
    targetType,
    targetValue,
    roundingOption,
    sellingPrice,
    sellerDiscount,
  ]);

  const comparisonList = useMemo(() => {
    const orderedPresets = MARKETPLACE_PRESETS.map(
      (preset) => presetConfigs[preset.id] || preset,
    );
    return compareMarketplaces({
      costs,
      mode,
      sellingPrice,
      sellerDiscount,
      targetType,
      targetValue,
      roundingOption,
      presets: orderedPresets,
    });
  }, [
    presetConfigs,
    costs,
    mode,
    sellingPrice,
    sellerDiscount,
    targetType,
    targetValue,
    roundingOption,
  ]);

  const whatsappSummaryText = useMemo(
    () =>
      formatWhatsAppSummary({
        productName,
        marketplaceConfig: activeMarketplaceConfig,
        calculationResult,
      }),
    [productName, activeMarketplaceConfig, calculationResult],
  );

  const applySkuRecordToForm = useCallback((sku) => {
    if (!sku) {
      return;
    }
    const targetPresetId =
      sku.marketplaceConfig?.presetId &&
      MARKETPLACE_PRESETS.some((p) => p.id === sku.marketplaceConfig.presetId)
        ? sku.marketplaceConfig.presetId
        : DEFAULT_PRESET_ID;

    setEditingSkuId(sku.id);
    setProductName(sku.productName || '');
    setCosts({
      baseCost: toInputString(sku.costs?.baseCost),
      packagingCost: toInputString(sku.costs?.packagingCost),
      operationalCost: toInputString(sku.costs?.operationalCost),
    });

    setPresetConfigs((prev) => ({
      ...prev,
      [targetPresetId]: {
        ...getPresetById(targetPresetId),
        ...sku.marketplaceConfig,
        id: targetPresetId,
      },
    }));
    setActivePresetId(targetPresetId);

    const skuMode =
      sku.pricing?.mode === CALCULATION_MODES.TARGET_PRICE
        ? CALCULATION_MODES.TARGET_PRICE
        : CALCULATION_MODES.PROFIT_CHECK;
    setMode(skuMode);
    setSellingPrice(toInputString(sku.pricing?.sellingPrice));
    setSellerDiscount(toInputString(sku.pricing?.sellerDiscount));
    setTargetType(
      sku.pricing?.targetType === TARGET_TYPES.MARGIN
        ? TARGET_TYPES.MARGIN
        : TARGET_TYPES.NOMINAL,
    );
    setTargetValue(toInputString(sku.pricing?.targetValue));
    setRoundingOption(
      sku.pricing?.roundingOption === '100' || sku.pricing?.roundingOption === '500'
        ? sku.pricing.roundingOption
        : 'none',
    );
  }, []);

  const updateCostField = useCallback((field, value) => {
    setCosts((prev) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  const selectPreset = useCallback((presetId) => {
    const validPreset = MARKETPLACE_PRESETS.find((preset) => preset.id === presetId);
    setActivePresetId(validPreset ? validPreset.id : DEFAULT_PRESET_ID);
  }, []);

  const updateMarketplaceField = useCallback(
    (field, value) => {
      setPresetConfigs((prev) => {
        const current = prev[activePresetId] || getPresetById(activePresetId);
        return {
          ...prev,
          [activePresetId]: {
            ...current,
            [field]: value,
          },
        };
      });
    },
    [activePresetId],
  );

  const resetActivePreset = useCallback(() => {
    setPresetConfigs((prev) => ({
      ...prev,
      [activePresetId]: getPresetById(activePresetId),
    }));
  }, [activePresetId]);

  const applyRecommendedPriceToProfitCheck = useCallback(() => {
    if (
      mode === CALCULATION_MODES.TARGET_PRICE &&
      calculationResult.isValid &&
      calculationResult.recommendedSellingPrice > 0
    ) {
      setSellingPrice(String(calculationResult.recommendedSellingPrice));
      setSellerDiscount('');
      setMode(CALCULATION_MODES.PROFIT_CHECK);
      return true;
    }
    return false;
  }, [mode, calculationResult]);

  const saveCurrentSku = useCallback(() => {
    if (!calculationResult.isValid) {
      return {
        ok: false,
        item: null,
        isUpdate: false,
        reason: 'INVALID_CALCULATION',
        error: calculationResult.errorMessage,
      };
    }

    const activeSellingPrice =
      mode === CALCULATION_MODES.TARGET_PRICE
        ? calculationResult.recommendedSellingPrice
        : calculationResult.sellingPrice;

    if (!activeSellingPrice || activeSellingPrice <= 0) {
      return {
        ok: false,
        item: null,
        isUpdate: false,
        reason: 'EMPTY_PRICE',
        error: 'Masukkan harga jual atau target laba sebelum menyimpan SKU.',
      };
    }

    const nowIso = new Date().toISOString();
    const record = {
      id: editingSkuId || generateSkuId(),
      productName: productName.trim() || 'Produk Tanpa Nama',
      createdAt: nowIso,
      updatedAt: nowIso,
      costs: {
        baseCost: hppSummary.baseCost,
        packagingCost: hppSummary.packagingCost,
        operationalCost: hppSummary.operationalCost,
        totalHpp: hppSummary.totalHpp,
      },
      marketplaceConfig: {
        presetId: activeMarketplaceConfig.id,
        platformName: activeMarketplaceConfig.platformName,
        adminFeePercent: sanitizeNumber(activeMarketplaceConfig.adminFeePercent),
        programFeePercent: sanitizeNumber(activeMarketplaceConfig.programFeePercent),
        programFeeCap: Math.round(sanitizeNumber(activeMarketplaceConfig.programFeeCap)),
        fixedOrderFee: Math.round(sanitizeNumber(activeMarketplaceConfig.fixedOrderFee)),
        includePph22: Boolean(activeMarketplaceConfig.includePph22),
        customFeePercent: sanitizeNumber(activeMarketplaceConfig.customFeePercent),
        customFeeFixed: Math.round(sanitizeNumber(activeMarketplaceConfig.customFeeFixed)),
      },
      pricing: {
        mode,
        sellingPrice: activeSellingPrice,
        sellerDiscount:
          mode === CALCULATION_MODES.TARGET_PRICE
            ? 0
            : calculationResult.sellerDiscount,
        targetType,
        targetValue: sanitizeNumber(targetValue),
        roundingOption,
        totalPlatformFee: calculationResult.totalPlatformFee,
        netProfit: calculationResult.netProfit,
        netMarginPercent: calculationResult.netMarginPercent,
      },
    };

    const res = upsertSkuItem(record);
    if (res.ok) {
      setSavedSkus(res.list);
      if (res.item) {
        setEditingSkuId(res.item.id);
      }
    }
    return {
      ok: res.ok,
      item: res.item,
      isUpdate: res.isUpdate,
      reason: res.ok ? undefined : 'STORAGE_ERROR',
      error: res.error,
    };
  }, [
    calculationResult,
    mode,
    editingSkuId,
    productName,
    hppSummary,
    activeMarketplaceConfig,
    targetType,
    targetValue,
    roundingOption,
  ]);

  const loadSkuIntoCalculator = useCallback(
    (skuId) => {
      const target = savedSkus.find((item) => item.id === skuId);
      if (!target) {
        return { ok: false };
      }
      applySkuRecordToForm(target);
      return { ok: true, item: target };
    },
    [savedSkus, applySkuRecordToForm],
  );

  const deleteSavedSku = useCallback(
    (skuId) => {
      const res = deleteSkuItem(skuId);
      if (res.ok) {
        setSavedSkus(res.list);
        if (editingSkuId === skuId) {
          setEditingSkuId(null);
        }
      }
      return res;
    },
    [editingSkuId],
  );

  const clearAllSavedSkus = useCallback(() => {
    const res = clearSkuList();
    if (res.ok) {
      setSavedSkus([]);
      setEditingSkuId(null);
    }
    return res;
  }, []);

  const loadSamplePresets = useCallback(() => {
    const samples = createSampleSkuRecords();
    const res = mergeSampleSkus(samples);
    if (res.ok) {
      setSavedSkus(res.list);
    }

    const isCalculatorEmpty =
      sanitizeNumber(costs.baseCost) === 0 &&
      sanitizeNumber(sellingPrice) === 0 &&
      sanitizeNumber(targetValue) === 0;

    let loadedFirstSample = false;
    if (isCalculatorEmpty && samples.length > 0) {
      applySkuRecordToForm(samples[0]);
      loadedFirstSample = true;
    }

    return {
      ok: res.ok,
      addedCount: res.addedCount,
      loadedFirstSample,
      error: res.error,
    };
  }, [costs.baseCost, sellingPrice, targetValue, applySkuRecordToForm]);

  const resetCalculator = useCallback(() => {
    setEditingSkuId(null);
    setProductName('');
    setCosts({
      baseCost: '',
      packagingCost: '',
      operationalCost: '',
    });
    setSellingPrice('');
    setSellerDiscount('');
    setTargetType(TARGET_TYPES.NOMINAL);
    setTargetValue('');
    setRoundingOption('none');
  }, []);

  const copySummary = useCallback(
    () => copyTextToClipboard(whatsappSummaryText),
    [whatsappSummaryText],
  );

  const exportSavedSkusCsv = useCallback(
    () => downloadSkuCsv(savedSkus),
    [savedSkus],
  );

  return {
    editingSkuId,
    productName,
    setProductName,
    costs,
    updateCostField,
    hppSummary,
    activePresetId,
    selectPreset,
    activeMarketplaceConfig,
    presetConfigs,
    updateMarketplaceField,
    resetActivePreset,
    mode,
    setMode,
    sellingPrice,
    setSellingPrice,
    sellerDiscount,
    setSellerDiscount,
    targetType,
    setTargetType,
    targetValue,
    setTargetValue,
    roundingOption,
    setRoundingOption,
    calculationResult,
    comparisonList,
    whatsappSummaryText,
    applyRecommendedPriceToProfitCheck,
    savedSkus,
    saveCurrentSku,
    loadSkuIntoCalculator,
    deleteSavedSku,
    clearAllSavedSkus,
    loadSamplePresets,
    resetCalculator,
    copySummary,
    exportSavedSkusCsv,
  };
}
