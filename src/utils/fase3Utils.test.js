import { describe, expect, it } from 'vitest';
import { CALCULATION_MODES } from '../constants/marketplacePresets.js';
import { createSampleSkuRecords } from '../constants/sampleSkus.js';
import {
  CSV_FILENAME,
  downloadSkuCsv,
  escapeCsvCell,
  formatWhatsAppSummary,
  generateSkuCsvContent,
} from './exportUtils.js';
import {
  formatDateTime,
  formatNumber,
  formatPercent,
  formatRupiah,
} from './formatters.js';
import { calculateProfitCheck, calculateTargetPrice } from './nettoEngine.js';
import {
  STORAGE_KEY,
  clearSkuList,
  deleteSkuItem,
  loadSkuList,
  mergeSampleSkus,
  normalizeSkuRecord,
  saveSkuList,
  upsertSkuItem,
} from './storage.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

describe('formatters (id-ID)', () => {
  it('formats positive, zero, and negative Rupiah values cleanly', () => {
    expect(formatRupiah(99000)).toBe('Rp99.000');
    expect(formatRupiah(0)).toBe('Rp0');
    expect(formatRupiah(-3100)).toBe('-Rp3.100');
    expect(formatRupiah(NaN)).toBe('Rp0');
  });

  it('formats integers, percentages, and ISO dates', () => {
    expect(formatNumber(42000)).toBe('42.000');
    expect(formatPercent(37.36)).toBe('37,36%');
    expect(formatPercent(14.5)).toBe('14,5%');
    expect(formatPercent(0)).toBe('0%');
    expect(formatDateTime('invalid')).toBe('-');
    expect(formatDateTime('2026-12-01T14:30:00Z')).not.toBe('-');
  });
});

describe('sampleSkus (FR-5)', () => {
  it('returns 3 realistic samples matching engine math and covering healthy, thin, and loss', () => {
    const samples = createSampleSkuRecords();
    expect(samples).toHaveLength(3);

    const statuses = samples.map((sku) => {
      const res = calculateProfitCheck({
        costs: sku.costs,
        marketplaceConfig: sku.marketplaceConfig,
        sellingPrice: sku.pricing.sellingPrice,
        sellerDiscount: sku.pricing.sellerDiscount,
      });
      expect(sku.costs.totalHpp).toBe(res.totalHpp);
      expect(sku.pricing.totalPlatformFee).toBe(res.totalPlatformFee);
      expect(sku.pricing.netProfit).toBe(res.netProfit);
      expect(sku.pricing.netMarginPercent).toBe(res.netMarginPercent);
      return res.marginStatus.code;
    });

    expect(statuses).toEqual(['healthy', 'thin', 'loss']);
  });
});

describe('storage (localStorage netto_sku_list)', () => {
  it('uses exact STORAGE_KEY netto_sku_list and recovers gracefully from empty or corrupt JSON', () => {
    expect(STORAGE_KEY).toBe('netto_sku_list');
    const mockStorage = createMemoryStorage();

    expect(loadSkuList(mockStorage)).toEqual([]);

    mockStorage.setItem(STORAGE_KEY, '{corrupt-json');
    expect(loadSkuList(mockStorage)).toEqual([]);

    mockStorage.setItem(STORAGE_KEY, JSON.stringify({ not: 'an-array' }));
    expect(loadSkuList(mockStorage)).toEqual([]);
  });

  it('normalizes valid records and rejects invalid ones', () => {
    expect(normalizeSkuRecord(null)).toBeNull();
    expect(normalizeSkuRecord({})).toBeNull();
    const normalized = normalizeSkuRecord({
      id: 'sku_1',
      costs: { baseCost: 10000 },
      pricing: { sellingPrice: 20000, netProfit: -500, netMarginPercent: -2.5 },
    });
    expect(normalized.productName).toBe('Produk Tanpa Nama');
    expect(normalized.costs.totalHpp).toBe(10000);
    expect(normalized.pricing.netProfit).toBe(-500);
  });

  it('supports upsert (create & update preserving createdAt), delete, clear, and idempotent sample merge', () => {
    const mockStorage = createMemoryStorage();
    const samples = createSampleSkuRecords();

    const createRes = upsertSkuItem(
      {
        id: 'custom_1',
        productName: 'Tas Kanvas',
        createdAt: '2026-12-01T10:00:00Z',
        costs: { baseCost: 30000 },
        pricing: { sellingPrice: 60000, netProfit: 20000, netMarginPercent: 33.33 },
      },
      mockStorage,
    );
    expect(createRes.ok).toBe(true);
    expect(createRes.isUpdate).toBe(false);
    expect(createRes.list).toHaveLength(1);

    const updateRes = upsertSkuItem(
      {
        id: 'custom_1',
        productName: 'Tas Kanvas Premium',
        createdAt: '2026-12-02T10:00:00Z',
        costs: { baseCost: 35000 },
        pricing: { sellingPrice: 70000, netProfit: 24000, netMarginPercent: 34.29 },
      },
      mockStorage,
    );
    expect(updateRes.ok).toBe(true);
    expect(updateRes.isUpdate).toBe(true);
    expect(updateRes.item.createdAt).toBe('2026-12-01T10:00:00Z');
    expect(updateRes.item.productName).toBe('Tas Kanvas Premium');

    const merge1 = mergeSampleSkus(samples, mockStorage);
    expect(merge1.ok).toBe(true);
    expect(merge1.addedCount).toBe(3);
    expect(merge1.list).toHaveLength(4);

    const merge2 = mergeSampleSkus(samples, mockStorage);
    expect(merge2.addedCount).toBe(0);
    expect(merge2.list).toHaveLength(4);

    const delRes = deleteSkuItem('custom_1', mockStorage);
    expect(delRes.list).toHaveLength(3);

    const clearRes = clearSkuList(mockStorage);
    expect(clearRes.ok).toBe(true);
    expect(clearRes.list).toEqual([]);

    expect(saveSkuList(samples, null).ok).toBe(false);
  });
});

describe('exportUtils (WhatsApp summary & CSV)', () => {
  it('formats WhatsApp summary for Mode A, Mode B, and invalid state without em dashes', () => {
    const samples = createSampleSkuRecords();
    const first = samples[0];
    const modeAResult = calculateProfitCheck({
      costs: first.costs,
      marketplaceConfig: first.marketplaceConfig,
      sellingPrice: first.pricing.sellingPrice,
      sellerDiscount: first.pricing.sellerDiscount,
    });

    const textA = formatWhatsAppSummary({
      productName: first.productName,
      marketplaceConfig: first.marketplaceConfig,
      calculationResult: modeAResult,
    });
    expect(textA).toContain('*RINGKASAN HITUNGAN NETTO*');
    expect(textA).toContain('Rp99.000');
    expect(textA).toContain('Rp35.120');
    expect(textA).toContain('37,36%');
    expect(textA).not.toContain('—');

    const modeBResult = calculateTargetPrice({
      costs: { baseCost: 44000 },
      marketplaceConfig: first.marketplaceConfig,
      targetType: 'nominal',
      targetValue: 15000,
      roundingOption: '500',
    });
    expect(modeBResult.mode).toBe(CALCULATION_MODES.TARGET_PRICE);
    const textB = formatWhatsAppSummary({
      productName: 'Kaos Target',
      marketplaceConfig: first.marketplaceConfig,
      calculationResult: modeBResult,
    });
    expect(textB).toContain('Rekomendasi Harga Jual:');
    expect(textB).not.toContain('—');

    const invalidResult = calculateTargetPrice({
      costs: { baseCost: 50000 },
      marketplaceConfig: { adminFeePercent: 80, programFeePercent: 25 },
      targetType: 'nominal',
      targetValue: 10000,
    });
    const textErr = formatWhatsAppSummary({
      productName: 'Error Test',
      marketplaceConfig: first.marketplaceConfig,
      calculationResult: invalidResult,
    });
    expect(textErr).toContain('100%');
    expect(textErr).not.toContain('—');
  });

  it('escapes CSV cells safely while preserving negative numbers and adding UTF-8 BOM', () => {
    expect(escapeCsvCell(-3100)).toBe('-3100');
    expect(escapeCsvCell('Kopi, "Arabika"')).toBe('"Kopi, ""Arabika"""');
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell('+cmd')).toBe("'+cmd");

    const samples = createSampleSkuRecords();
    const csv = generateSkuCsvContent(samples);
    expect(csv.startsWith('\uFEFFID SKU,Nama Produk,Platform')).toBe(true);
    expect(csv).toContain('Kaos Oversize Cotton Combed 24s');
    expect(csv).toContain('-3100');
    expect(csv).not.toContain('—');
  });

  it('guards downloadSkuCsv against empty SKU lists', () => {
    expect(CSV_FILENAME).toBe('netto-rekap-sku.csv');
    expect(downloadSkuCsv([])).toEqual({ ok: false, reason: 'EMPTY_LIST' });
  });
});
