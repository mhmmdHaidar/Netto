import { useEffect, useRef, useState } from 'react';
import { Info, Menu, X } from 'lucide-react';

/**
 * Bilah navigasi atas datar bergaya editorial dengan aksen garis atas, tombol petunjuk (i), dan menu seluler responsif.
 */
export default function Navbar({ savedCount, onLoadSamples, onOpenGuide, guideButtonRef }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleBtnRef = useRef(null);

  useEffect(() => {
    if (!mobileOpen) {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const navItems = [
    { href: '#kalkulator', label: 'Kalkulator' },
    { href: '#komparasi', label: 'Komparasi' },
    { href: '#daftar-sku', label: 'Daftar SKU', count: savedCount },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5EDF5] bg-white">
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-[#533AFD] via-[#533AFD] to-[#FF7A00]"
      />
      <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#kalkulator"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[4px] pr-2 text-[#061B31] transition-colors hover:text-[#533AFD]"
        >
          <span className="text-[19px] font-medium tracking-[-0.02em]">Netto</span>
          <span className="font-mono-token rounded-full border border-[#E5EDF5] bg-[#F6F9FC] px-2.5 py-0.5 text-[12px] font-medium leading-[16px] text-[#556375]">
            v1.0
          </span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] px-3.5 text-[14px] font-normal text-[#061B31] transition-colors hover:bg-[#F6F9FC] hover:text-[#533AFD]"
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && item.count > 0 ? (
                <span className="font-mono-token rounded-full border border-[#B9B9F9] bg-[#F4F2FF] px-2 py-0.5 text-[11px] font-medium leading-[14px] text-[#533AFD] tabular-nums">
                  {item.count}
                </span>
              ) : null}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            ref={guideButtonRef}
            type="button"
            onClick={onOpenGuide}
            aria-label="Buka petunjuk dan kamus istilah"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[4px] border border-[#738297]/80 bg-white px-3 text-[14px] font-normal text-[#061B31] transition-colors hover:border-[#533AFD] hover:bg-[#F4F2FF] hover:text-[#533AFD]"
          >
            <Info className="h-4 w-4 text-[#533AFD]" aria-hidden="true" />
            <span className="hidden sm:inline">Petunjuk</span>
          </button>

          <button
            type="button"
            onClick={onLoadSamples}
            className="hidden min-h-[44px] items-center justify-center rounded-[4px] border border-[#533AFD] bg-white px-4 text-[14px] font-normal text-[#533AFD] transition-colors hover:bg-[#F4F2FF] active:bg-[#EBE7FF] sm:inline-flex"
          >
            Muat Contoh Produk
          </button>

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#738297]/80 bg-white px-3.5 text-[14px] font-normal text-[#061B31] transition-colors hover:border-[#533AFD] hover:text-[#533AFD] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{mobileOpen ? 'Tutup' : 'Menu'}</span>
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Navigasi seluler"
          className="border-t border-[#E5EDF5] bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-between rounded-[4px] px-3 text-[15px] font-normal text-[#061B31] transition-colors hover:bg-[#F6F9FC] hover:text-[#533AFD]"
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 ? (
                  <span className="font-mono-token rounded-full border border-[#B9B9F9] bg-[#F4F2FF] px-2 py-0.5 text-[12px] font-medium text-[#533AFD] tabular-nums">
                    {item.count}
                  </span>
                ) : null}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenGuide();
              }}
              className="mt-1 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#738297]/80 bg-white px-4 text-[14px] font-normal text-[#061B31] transition-colors hover:border-[#533AFD] hover:bg-[#F4F2FF] hover:text-[#533AFD]"
            >
              <Info className="h-4 w-4 text-[#533AFD]" aria-hidden="true" />
              <span>Petunjuk &amp; Kamus Istilah</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLoadSamples();
              }}
              className="mt-1 flex min-h-[44px] w-full items-center justify-center rounded-[4px] border border-[#533AFD] bg-white px-4 text-[14px] font-normal text-[#533AFD] transition-colors hover:bg-[#F4F2FF]"
            >
              Muat Contoh Produk
            </button>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
