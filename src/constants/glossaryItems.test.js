import { describe, expect, it } from 'vitest';
import { GLOSSARY_ITEMS, GUIDE_CATEGORIES } from './glossaryItems.js';

describe('glossaryItems (Petunjuk & Kamus Istilah)', () => {
  it('contains all essential beginner financial terms and valid categories without em dashes', () => {
    const validCategories = new Set(
      GUIDE_CATEGORIES.filter((c) => c.id !== 'all').map((c) => c.id),
    );
    const ids = new Set(GLOSSARY_ITEMS.map((item) => item.id));

    const requiredIds = [
      'hpp',
      'sku',
      'harga_dasar',
      'biaya_admin',
      'biaya_program',
      'program_cap',
      'biaya_proses',
      'pph22',
      'dana_bersih',
      'laba_bersih',
      'margin_bersih',
      'status_margin',
      'mode_cek_profit',
      'mode_rekomendasi',
    ];

    for (const reqId of requiredIds) {
      expect(ids.has(reqId)).toBe(true);
    }

    for (const category of GUIDE_CATEGORIES) {
      expect(category.label).not.toContain('—');
    }

    for (const item of GLOSSARY_ITEMS) {
      expect(validCategories.has(item.category)).toBe(true);
      expect(item.term.trim().length).toBeGreaterThan(0);
      expect(item.summary.trim().length).toBeGreaterThan(0);
      expect(item.formulaOrExample.trim().length).toBeGreaterThan(0);
      expect(item.term).not.toContain('—');
      expect(item.summary).not.toContain('—');
      expect(item.formulaOrExample).not.toContain('—');
    }
  });
});
