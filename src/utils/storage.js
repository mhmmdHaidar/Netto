/**
 * Persistensi aman localStorage di bawah kunci `netto_sku_list`
 * mengikuti struktur JSON & relasi ERD pada PRD Netto.
 */

import {
  CALCULATION_MODES,
  DEFAULT_PRESET_ID,
  TARGET_TYPES,
  getPresetById,
} from '../constants/marketplacePresets.js';
import { calculateTotalHpp, roundTo2, sanitizeNumber } from './nettoEngine.js';

export const STORAGE_KEY = 'netto_sku_list';

function getDefaultStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Menghasilkan ID unik untuk entitas SKU_ITEM.
 * @returns {string}
 */
export function generateSkuId() {
  return `netto_sku_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Memvalidasi dan menormalkan dokumen SKU ke skema PRD Section 6 + ERD.
 * Mengembalikan null jika objek tidak valid.
 * @param {unknown} raw
 * @returns {object|null}
 */
export function normalizeSkuRecord(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  if (typeof raw.id !== 'string' || raw.id.trim() === '') {
    return null;
  }

  const nowIso = new Date().toISOString();
  const createdAt =
    typeof raw.createdAt === 'string' && raw.createdAt.trim() !== ''
      ? raw.createdAt
      : nowIso;
  const updatedAt =
    typeof raw.updatedAt === 'string' && raw.updatedAt.trim() !== ''
      ? raw.updatedAt
      : createdAt;

  const rawCosts = raw.costs && typeof raw.costs === 'object' ? raw.costs : {};
  const hpp = calculateTotalHpp(rawCosts);

  const rawMp =
    raw.marketplaceConfig && typeof raw.marketplaceConfig === 'object'
      ? raw.marketplaceConfig
      : {};
  const presetFallback = getPresetById(
    typeof rawMp.presetId === 'string' ? rawMp.presetId : DEFAULT_PRESET_ID,
  );

  const marketplaceConfig = {
    presetId:
      typeof rawMp.presetId === 'string' && rawMp.presetId.trim() !== ''
        ? rawMp.presetId
        : presetFallback.id,
    platformName:
      typeof rawMp.platformName === 'string' && rawMp.platformName.trim() !== ''
        ? rawMp.platformName
        : presetFallback.platformName,
    adminFeePercent:
      rawMp.adminFeePercent !== undefined
        ? sanitizeNumber(rawMp.adminFeePercent)
        : presetFallback.adminFeePercent,
    programFeePercent:
      rawMp.programFeePercent !== undefined
        ? sanitizeNumber(rawMp.programFeePercent)
        : presetFallback.programFeePercent,
    programFeeCap:
      rawMp.programFeeCap !== undefined
        ? Math.round(sanitizeNumber(rawMp.programFeeCap))
        : presetFallback.programFeeCap,
    fixedOrderFee:
      rawMp.fixedOrderFee !== undefined
        ? Math.round(sanitizeNumber(rawMp.fixedOrderFee))
        : presetFallback.fixedOrderFee,
    includePph22: Boolean(rawMp.includePph22),
    customFeePercent: sanitizeNumber(rawMp.customFeePercent),
    customFeeFixed: Math.round(sanitizeNumber(rawMp.customFeeFixed)),
  };

  const rawPricing =
    raw.pricing && typeof raw.pricing === 'object' ? raw.pricing : {};
  const mode =
    rawPricing.mode === CALCULATION_MODES.TARGET_PRICE
      ? CALCULATION_MODES.TARGET_PRICE
      : CALCULATION_MODES.PROFIT_CHECK;
  const targetType =
    rawPricing.targetType === TARGET_TYPES.MARGIN
      ? TARGET_TYPES.MARGIN
      : TARGET_TYPES.NOMINAL;
  const roundingOption =
    rawPricing.roundingOption === '100' || rawPricing.roundingOption === '500'
      ? rawPricing.roundingOption
      : 'none';

  const netProfitRaw = Number(rawPricing.netProfit);
  const netMarginRaw = Number(rawPricing.netMarginPercent);

  return {
    id: raw.id.trim(),
    productName:
      typeof raw.productName === 'string' && raw.productName.trim() !== ''
        ? raw.productName.trim()
        : 'Produk Tanpa Nama',
    createdAt,
    updatedAt,
    costs: {
      baseCost: hpp.baseCost,
      packagingCost: hpp.packagingCost,
      operationalCost: hpp.operationalCost,
      totalHpp: hpp.totalHpp,
    },
    marketplaceConfig,
    pricing: {
      mode,
      sellingPrice: Math.round(sanitizeNumber(rawPricing.sellingPrice)),
      sellerDiscount: Math.round(sanitizeNumber(rawPricing.sellerDiscount)),
      targetType,
      targetValue: sanitizeNumber(rawPricing.targetValue),
      roundingOption,
      totalPlatformFee: Math.round(sanitizeNumber(rawPricing.totalPlatformFee)),
      netProfit: Number.isFinite(netProfitRaw) ? Math.round(netProfitRaw) : 0,
      netMarginPercent: Number.isFinite(netMarginRaw) ? roundTo2(netMarginRaw) : 0,
    },
  };
}

/**
 * Memuat daftar SKU tersimpan dari localStorage secara aman.
 * @param {Storage|null} storageBackend
 * @returns {Array<object>}
 */
export function loadSkuList(storageBackend = getDefaultStorage()) {
  if (!storageBackend) {
    return [];
  }
  try {
    const rawText = storageBackend.getItem(STORAGE_KEY);
    if (!rawText) {
      return [];
    }
    const parsed = JSON.parse(rawText);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.map(normalizeSkuRecord).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Menyimpan seluruh array SKU ke localStorage.
 * @param {Array<object>} list
 * @param {Storage|null} storageBackend
 * @returns {{ ok: boolean, error?: string }}
 */
export function saveSkuList(list, storageBackend = getDefaultStorage()) {
  if (!storageBackend) {
    return { ok: false, error: 'Penyimpanan lokal (localStorage) tidak tersedia.' };
  }
  try {
    const normalized = Array.isArray(list)
      ? list.map(normalizeSkuRecord).filter(Boolean)
      : [];
    storageBackend.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal menyimpan data ke localStorage.',
    };
  }
}

/**
 * Menambahkan atau memperbarui satu item SKU di localStorage.
 * @param {object} skuRecord
 * @param {Storage|null} storageBackend
 * @returns {{ ok: boolean, list: Array<object>, item: object|null, isUpdate: boolean, error?: string }}
 */
export function upsertSkuItem(skuRecord, storageBackend = getDefaultStorage()) {
  const normalized = normalizeSkuRecord(skuRecord);
  if (!normalized) {
    return {
      ok: false,
      list: loadSkuList(storageBackend),
      item: null,
      isUpdate: false,
      error: 'Data SKU tidak valid.',
    };
  }

  const existingList = loadSkuList(storageBackend);
  const existingIndex = existingList.findIndex((item) => item.id === normalized.id);
  let nextList;
  let finalItem;
  let isUpdate = false;

  if (existingIndex >= 0) {
    isUpdate = true;
    const prev = existingList[existingIndex];
    finalItem = {
      ...normalized,
      createdAt: prev.createdAt,
      updatedAt: new Date().toISOString(),
    };
    nextList = existingList.map((item, idx) => (idx === existingIndex ? finalItem : item));
  } else {
    finalItem = normalized;
    nextList = [finalItem, ...existingList];
  }

  const saveResult = saveSkuList(nextList, storageBackend);
  return {
    ok: saveResult.ok,
    list: saveResult.ok ? nextList : existingList,
    item: finalItem,
    isUpdate,
    error: saveResult.error,
  };
}

/**
 * Menghapus satu item SKU berdasarkan ID.
 * @param {string} skuId
 * @param {Storage|null} storageBackend
 * @returns {{ ok: boolean, list: Array<object>, error?: string }}
 */
export function deleteSkuItem(skuId, storageBackend = getDefaultStorage()) {
  const existingList = loadSkuList(storageBackend);
  const nextList = existingList.filter((item) => item.id !== skuId);
  const saveResult = saveSkuList(nextList, storageBackend);
  return {
    ok: saveResult.ok,
    list: saveResult.ok ? nextList : existingList,
    error: saveResult.error,
  };
}

/**
 * Menghapus seluruh daftar SKU tersimpan.
 * @param {Storage|null} storageBackend
 * @returns {{ ok: boolean, list: Array<object>, error?: string }}
 */
export function clearSkuList(storageBackend = getDefaultStorage()) {
  const saveResult = saveSkuList([], storageBackend);
  return {
    ok: saveResult.ok,
    list: saveResult.ok ? [] : loadSkuList(storageBackend),
    error: saveResult.error,
  };
}

/**
 * Menggabungkan contoh SKU ke daftar yang sudah ada tanpa duplikasi ID.
 * @param {Array<object>} sampleRecords
 * @param {Storage|null} storageBackend
 * @returns {{ ok: boolean, list: Array<object>, addedCount: number, error?: string }}
 */
export function mergeSampleSkus(sampleRecords, storageBackend = getDefaultStorage()) {
  const existingList = loadSkuList(storageBackend);
  const existingIds = new Set(existingList.map((item) => item.id));
  const normalizedSamples = Array.isArray(sampleRecords)
    ? sampleRecords.map(normalizeSkuRecord).filter(Boolean)
    : [];

  const toAdd = normalizedSamples.filter((sample) => !existingIds.has(sample.id));
  const nextList = [...toAdd, ...existingList];
  const saveResult = saveSkuList(nextList, storageBackend);

  return {
    ok: saveResult.ok,
    list: saveResult.ok ? nextList : existingList,
    addedCount: saveResult.ok ? toAdd.length : 0,
    error: saveResult.error,
  };
}
