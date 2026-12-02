import { useEffect, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { CALCULATION_MODES } from '../../constants/marketplacePresets.js';
import { formatDateTime, formatPercent, formatRupiah } from '../../utils/formatters.js';
import { classifyMarginStatus } from '../../utils/nettoEngine.js';

function getMarginColorClass(code) {
  if (code === 'loss') {
    return 'text-[#B91C1C]';
  }
  if (code === 'thin') {
    return 'text-[#9A4D00]';
  }
  return 'text-[#0F7B4E]';
}

/**
 * FR-5: Manajemen daftar SKU lokal (localStorage), contoh produk, muat ulang, hapus, dan ekspor CSV.
 */
export default function SavedSkuList({
  savedSkus,
  editingSkuId,
  onLoadSku,
  onDeleteSku,
  onClearAll,
  onLoadSamples,
  onExportCsv,
}) {
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!confirmClear) {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setConfirmClear(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmClear]);

  return (
    <section id="daftar-sku" aria-labelledby="sku-heading" className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="sku-heading"
              className="text-[26px] font-light leading-[32px] tracking-[-0.02em] text-[#061B31] sm:text-[32px] sm:leading-[36px]"
            >
              Daftar SKU Tersimpan
            </h2>
            <span className="font-mono-token rounded-full border border-[#E5EDF5] bg-[#F6F9FC] px-2.5 py-0.5 text-[12px] font-medium text-[#556375] tabular-nums">
              {savedSkus.length} item
            </span>
          </div>
          <p className="mt-1.5 text-[14px] font-light leading-[22px] text-[#556375]">
            Disimpan lokal di browser Anda pada kunci{' '}
            <code className="font-mono-token rounded-[4px] border border-[#E5EDF5] bg-[#F6F9FC] px-1.5 py-0.5 text-[12px] font-medium text-[#061B31]">
              netto_sku_list
            </code>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onLoadSamples}
            className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] border border-[#533AFD] bg-white px-5 text-[15px] font-normal text-[#533AFD] transition-colors hover:bg-[#F4F2FF]"
          >
            Muat Contoh Produk
          </button>

          <button
            type="button"
            disabled={savedSkus.length === 0}
            onClick={onExportCsv}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] bg-[#533AFD] px-5 text-[15px] font-normal text-white transition-colors hover:bg-[#4329E8] disabled:opacity-45"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Unduh CSV</span>
          </button>

          {savedSkus.length > 0 ? (
            confirmClear ? (
              <div className="flex flex-wrap items-center gap-2 rounded-[4px] border border-[#D73A31]/60 bg-[#FEF2F2] px-3 py-1">
                <span className="text-[13px] font-medium text-[#061B31]">
                  Yakin hapus semua?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="min-h-[44px] rounded-[4px] px-3 text-[13px] font-medium text-[#B91C1C] hover:bg-[#D73A31]/10"
                >
                  Ya, Hapus Semua
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[44px] rounded-[4px] px-3 text-[13px] font-normal text-[#061B31] hover:bg-white"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[4px] border border-[#738297]/80 bg-white px-4 text-[14px] font-normal text-[#061B31] transition-colors hover:border-[#D73A31] hover:text-[#B91C1C]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Hapus Semua</span>
              </button>
            )
          ) : null}
        </div>
      </div>

      {savedSkus.length === 0 ? (
        <div className="rounded-[6px] border border-dashed border-[#B9B9F9] bg-[#F6F9FC] p-6">
          <p className="text-[15px] font-medium text-[#061B31]">
            Belum ada SKU tersimpan di browser ini.
          </p>
          <p className="mt-1 text-[14px] font-light leading-[22px] text-[#556375]">
            Simpan hasil hitungan dari panel ringkasan untuk membandingkan stok produk Anda, atau muat 3 contoh produk siap uji.
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={onLoadSamples}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] bg-[#533AFD] px-6 text-[15px] font-normal text-white transition-colors hover:bg-[#4329E8]"
            >
              Muat 3 Contoh Produk
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {savedSkus.map((sku) => {
            const isEditing = sku.id === editingSkuId;
            const status = classifyMarginStatus(
              sku.pricing.netProfit,
              sku.pricing.netMarginPercent,
              true,
            );
            const marginColor = getMarginColorClass(status.code);

            return (
              <article
                key={sku.id}
                className={`rounded-[6px] border p-5 transition-colors ${
                  isEditing
                    ? 'border-[#533AFD] bg-[#F4F2FF]'
                    : 'border-[#E5EDF5] bg-white'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[16px] font-medium leading-[22px] text-[#061B31]">
                      {sku.productName}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-token rounded-full border border-[#E5EDF5] bg-[#F6F9FC] px-2.5 py-0.5 text-[11px] font-medium text-[#061B31]">
                        {sku.marketplaceConfig.platformName}
                      </span>
                      <span className="rounded-full border border-[#E5EDF5] bg-white px-2.5 py-0.5 text-[11px] font-normal text-[#556375]">
                        {sku.pricing.mode === CALCULATION_MODES.TARGET_PRICE
                          ? 'Target Harga'
                          : 'Cek Profit'}
                      </span>
                    </div>
                  </div>
                  <span className="text-[12px] text-[#556375]">
                    {formatDateTime(sku.updatedAt || sku.createdAt)}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#E5EDF5] pt-3.5 text-[13px] sm:grid-cols-4">
                  <div>
                    <dt className="text-[#556375]">Total HPP</dt>
                    <dd className="font-medium text-[#061B31] tabular-nums">
                      {formatRupiah(sku.costs.totalHpp)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#556375]">Harga Jual</dt>
                    <dd className="font-medium text-[#061B31] tabular-nums">
                      {formatRupiah(sku.pricing.sellingPrice)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#556375]">Laba Bersih</dt>
                    <dd className={`font-medium tabular-nums ${marginColor}`}>
                      {formatRupiah(sku.pricing.netProfit)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#556375]">Margin</dt>
                    <dd className={`font-medium tabular-nums ${marginColor}`}>
                      {formatPercent(sku.pricing.netMarginPercent)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className={`text-[12px] font-medium ${marginColor}`}>
                    {status.label}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadSku(sku.id)}
                      aria-label={`Muat ${sku.productName} ke kalkulator`}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border px-3.5 text-[13px] font-medium transition-colors ${
                        isEditing
                          ? 'border-[#533AFD] bg-[#533AFD] text-white'
                          : 'border-[#533AFD] bg-white text-[#533AFD] hover:bg-[#F4F2FF]'
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isEditing ? 'Sedang Diedit' : 'Muat'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteSku(sku.id)}
                      aria-label={`Hapus ${sku.productName}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-[#738297]/80 bg-white px-3 text-[13px] font-normal text-[#556375] transition-colors hover:border-[#D73A31] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
