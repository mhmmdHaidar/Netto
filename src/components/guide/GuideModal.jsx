import { useEffect, useMemo, useRef, useState } from 'react';
import { Info, Search, X } from 'lucide-react';
import { GLOSSARY_ITEMS, GUIDE_CATEGORIES } from '../../constants/glossaryItems.js';

/**
 * Dialog petunjuk terpadu dan kamus istilah finansial marketplace untuk pengguna awam.
 * Dapat dicari dengan kata kunci dan difilter per kategori.
 */
export default function GuideModal({ isOpen, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 0);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return GLOSSARY_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;
      if (!matchesCategory) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.term.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.formulaOrExample.toLowerCase().includes(query) ||
        item.shortTag.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, activeCategory]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061B31]/45 p-3 sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-modal-title"
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-[6px] border border-[#E5EDF5] bg-white text-[#061B31]"
      >
        <div className="border-b border-[#E5EDF5] bg-white px-4 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#B9B9F9] bg-[#F4F2FF] text-[#533AFD]"
                aria-hidden="true"
              >
                <Info className="h-4 w-4" />
              </span>
              <div>
                <h2
                  id="guide-modal-title"
                  className="text-[20px] font-normal leading-[26px] tracking-[-0.01em] text-[#061B31]"
                >
                  Petunjuk &amp; Kamus Istilah Netto
                </h2>
                <p className="mt-0.5 text-[14px] font-light leading-[20px] text-[#556375]">
                  Penjelasan sederhana istilah HPP, potongan marketplace, laba bersih, margin, dan cara memakai kalkulator.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup petunjuk"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[4px] border border-[#738297]/60 bg-white text-[#556375] transition-colors hover:border-[#533AFD] hover:bg-[#F6F9FC] hover:text-[#061B31]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="guide-search" className="sr-only">
                Cari istilah atau petunjuk
              </label>
              <div className="flex min-h-[44px] items-center rounded-[4px] border border-[#738297]/80 bg-white px-3.5 transition-colors hover:border-[#533AFD] focus-within:border-[#533AFD] focus-within:ring-2 focus-within:ring-[#533AFD]/20">
                <Search className="mr-2.5 h-4 w-4 shrink-0 text-[#556375]" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  id="guide-search"
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Cari istilah, misal: HPP, margin, cap, PPh 22..."
                  className="min-h-[40px] w-full min-w-0 bg-transparent text-[14px] font-normal text-[#061B31] placeholder:text-[#556375]/70 focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus kata kunci pencarian"
                    className="ml-2 flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[4px] text-[#556375] hover:bg-[#F6F9FC] hover:text-[#061B31]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>

            <div
              role="group"
              aria-label="Filter kategori petunjuk"
              className="flex flex-wrap gap-2"
            >
              {GUIDE_CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(category.id)}
                    className={`min-h-[44px] rounded-full border px-3.5 text-[13px] transition-colors ${
                      isActive
                        ? 'border-[#533AFD] bg-[#F4F2FF] font-medium text-[#533AFD]'
                        : 'border-[#E5EDF5] bg-[#F6F9FC] font-normal text-[#061B31] hover:border-[#533AFD] hover:bg-white'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#F6F9FC] p-4 sm:p-6">
          {filteredItems.length === 0 ? (
            <div className="rounded-[6px] border border-dashed border-[#B9B9F9] bg-white p-6 text-center">
              <p className="text-[15px] font-medium text-[#061B31]">
                Tidak ada petunjuk yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
              </p>
              <p className="mt-1 text-[14px] font-light text-[#556375]">
                Coba kata lain seperti HPP, laba, margin, diskon, atau tampilkan semua kategori.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-[#533AFD] bg-white px-4 text-[14px] font-normal text-[#533AFD] hover:bg-[#F4F2FF]"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[6px] border border-[#E5EDF5] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[15px] font-medium leading-[22px] text-[#061B31]">
                      {item.term}
                    </h3>
                    <span className="rounded-full border border-[#E5EDF5] bg-[#F6F9FC] px-2.5 py-0.5 text-[11px] font-medium text-[#556375]">
                      {item.shortTag}
                    </span>
                  </div>
                  <p className="mt-2 text-[14px] font-normal leading-[22px] text-[#061B31]">
                    {item.summary}
                  </p>
                  <p className="font-mono-token mt-2.5 rounded-[4px] border border-[#E5EDF5] bg-[#F6F9FC] px-3 py-2 text-[12px] font-normal leading-[18px] text-[#556375]">
                    {item.formulaOrExample}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EDF5] bg-white px-4 py-3 sm:px-6">
          <p className="text-[13px] text-[#556375] tabular-nums">
            Menampilkan {filteredItems.length} dari {GLOSSARY_ITEMS.length} petunjuk
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#533AFD] px-5 text-[14px] font-normal text-white transition-colors hover:bg-[#4329E8]"
          >
            Tutup Petunjuk
          </button>
        </div>
      </div>
    </div>
  );
}
