import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  Save,
} from 'lucide-react';
import { CALCULATION_MODES } from '../../constants/marketplacePresets.js';
import { formatPercent, formatRupiah } from '../../utils/formatters.js';

/**
 * Panel hasil utama kalkulasi: status margin, angka laba/rekomendasi, rincian potongan, dan aksi.
 */
export default function ProfitSummaryPanel({
  calculationResult,
  marketplaceConfig,
  editingSkuId,
  onSaveSku,
  onCopySummary,
  onApplyRecommendedPrice,
  onResetForm,
  onLoadSamples,
}) {
  const [copyState, setCopyState] = useState('idle');

  const isTargetMode = calculationResult.mode === CALCULATION_MODES.TARGET_PRICE;

  const handleCopyClick = async () => {
    setCopyState('copying');
    const result = await onCopySummary();
    if (result?.ok) {
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2000);
    } else {
      setCopyState('idle');
    }
  };

  if (!calculationResult.isValid) {
    return (
      <section
        aria-labelledby="summary-heading"
        className="rounded-[6px] border border-[#D73A31] bg-white p-5"
      >
        <h2
          id="summary-heading"
          className="text-[18px] font-normal leading-[24px] tracking-[-0.01em] text-[#061B31]"
        >
          Hasil Perhitungan
        </h2>

        <div
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-[6px] border border-[#D73A31]/60 bg-[#FEF2F2] p-4"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" aria-hidden="true" />
          <div className="min-w-0 space-y-1.5">
            <p className="text-[15px] font-medium leading-[22px] text-[#B91C1C]">
              {calculationResult.errorMessage}
            </p>
            <p className="text-[13px] leading-[18px] text-[#061B31]">
              Kurangi persentase potongan marketplace atau turunkan target margin agar totalnya di bawah 100%.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onResetForm}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] border border-[#738297]/80 bg-white px-5 text-[14px] font-normal text-[#061B31] transition-colors hover:border-[#061B31] hover:bg-[#F6F9FC]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Form</span>
          </button>
        </div>
      </section>
    );
  }

  const isEmptyState = isTargetMode
    ? calculationResult.totalHpp === 0 && calculationResult.targetValue === 0
    : !calculationResult.hasSellingPrice;

  if (isEmptyState) {
    return (
      <section
        aria-labelledby="summary-heading"
        className="rounded-[6px] border border-[#E5EDF5] bg-white p-5"
      >
        <h2
          id="summary-heading"
          className="text-[18px] font-normal leading-[24px] tracking-[-0.01em] text-[#061B31]"
        >
          Hasil Perhitungan
        </h2>

        <div className="mt-4 rounded-[6px] border border-dashed border-[#B9B9F9] bg-[#F6F9FC] p-5">
          <p className="text-[15px] font-medium leading-[22px] text-[#061B31]">
            Belum ada simulasi harga yang dihitung.
          </p>
          <p className="mt-1.5 text-[14px] font-light leading-[22px] text-[#556375]">
            Masukkan harga beli dan {isTargetMode ? 'target laba' : 'harga jual'} di panel sebelah kiri, atau muat contoh produk untuk langsung menguji perhitungan.
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={onLoadSamples}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] border border-[#533AFD] bg-white px-5 text-[15px] font-normal text-[#533AFD] transition-colors hover:bg-[#F4F2FF]"
            >
              Muat Contoh Produk
            </button>
          </div>
        </div>
      </section>
    );
  }

  const { marginStatus, feeBreakdown } = calculationResult;
  const statusStyles = {
    loss: {
      container: 'border-[#D73A31]/55 bg-[#FEF2F2]',
      text: 'text-[#B91C1C]',
      Icon: AlertCircle,
      detail: `Rugi ${formatRupiah(marginStatus.lossAmount)} per transaksi. Naikkan harga jual atau kurangi diskon.`,
    },
    thin: {
      container: 'border-[#9A4D00]/45 bg-[#FFF7ED]',
      text: 'text-[#9A4D00]',
      Icon: AlertTriangle,
      detail: 'Margin di bawah 10%. Waspadai risiko biaya iklan, retur, atau perubahan tarif promo.',
    },
    healthy: {
      container: 'border-[#0F7B4E]/40 bg-[#ECFDF5]',
      text: 'text-[#0F7B4E]',
      Icon: CheckCircle2,
      detail: 'Margin bersih berada di zona sehat (10% atau lebih).',
    },
  };

  const activeStatus = statusStyles[marginStatus.code] || statusStyles.healthy;
  const StatusIcon = activeStatus.Icon;

  const profitColorClass =
    calculationResult.netProfit < 0
      ? 'text-[#B91C1C]'
      : marginStatus.code === 'thin'
        ? 'text-[#9A4D00]'
        : 'text-[#0F7B4E]';

  return (
    <section
      aria-labelledby="summary-heading"
      className="rounded-[6px] border border-[#E5EDF5] bg-white p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="summary-heading"
          className="text-[18px] font-normal leading-[24px] tracking-[-0.01em] text-[#061B31]"
        >
          {isTargetMode ? 'Rekomendasi Harga Jual' : 'Ringkasan Profitabilitas'}
        </h2>
        <span className="font-mono-token rounded-full border border-[#E5EDF5] bg-[#F6F9FC] px-2.5 py-0.5 text-[12px] font-medium text-[#061B31]">
          {marketplaceConfig.shortName || marketplaceConfig.platformName}
        </span>
      </div>

      <div
        role="status"
        className={`mt-4 flex items-start gap-2.5 rounded-[6px] border p-3.5 ${activeStatus.container}`}
      >
        <StatusIcon className={`mt-0.5 h-4 w-4 shrink-0 ${activeStatus.text}`} aria-hidden="true" />
        <div className="min-w-0">
          <p className={`text-[14px] font-medium leading-[20px] ${activeStatus.text}`}>
            {marginStatus.label}
          </p>
          <p className="mt-0.5 text-[13px] leading-[18px] text-[#061B31]">
            {activeStatus.detail}
          </p>
        </div>
      </div>

      {calculationResult.discountExceedsPrice ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-[6px] border border-[#9A4D00]/45 bg-[#FFF7ED] p-3"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#9A4D00]" aria-hidden="true" />
          <p className="text-[13px] leading-[18px] text-[#061B31]">
            Diskon penjual menyamai atau melebihi harga jual, sehingga harga dasar pengenaan biaya menjadi Rp0.
          </p>
        </div>
      ) : null}

      <div className="mt-4 rounded-[6px] border border-[#E5EDF5] bg-[#F6F9FC] p-4">
        {isTargetMode ? (
          <div>
            <p className="text-[13px] font-normal text-[#556375]">
              Rekomendasi Harga Jual Minimum
            </p>
            <p className="mt-1 text-[32px] font-light leading-[38px] tracking-[-0.02em] text-[#061B31] tabular-nums sm:text-[36px]">
              {formatRupiah(calculationResult.recommendedSellingPrice)}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-[#E5EDF5] pt-3 text-[14px]">
              <span className="text-[#556375]">
                Simulasi Laba:{' '}
                <strong className={`font-medium tabular-nums ${profitColorClass}`}>
                  {formatRupiah(calculationResult.netProfit)}
                </strong>
              </span>
              <span className="text-[#556375]">
                Margin:{' '}
                <strong className={`font-medium tabular-nums ${profitColorClass}`}>
                  {formatPercent(calculationResult.netMarginPercent)}
                </strong>
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[13px] font-normal text-[#556375]">Laba Bersih per Unit</p>
              <p
                className={`mt-1 text-[32px] font-light leading-[38px] tracking-[-0.02em] tabular-nums sm:text-[36px] ${profitColorClass}`}
              >
                {formatRupiah(calculationResult.netProfit)}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[13px] font-normal text-[#556375]">Margin Bersih</p>
              <p className={`mt-1 text-[24px] font-light leading-[28px] tabular-nums ${profitColorClass}`}>
                {formatPercent(calculationResult.netMarginPercent)}
              </p>
            </div>
          </div>
        )}
      </div>

      <dl className="mt-4 divide-y divide-[#E5EDF5] text-[14px] leading-[20px]">
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-[#556375]">Harga Dasar Kena Biaya</dt>
          <dd className="font-medium text-[#061B31] tabular-nums">
            {formatRupiah(calculationResult.netSellingPrice)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-[#556375]">Total HPP per Unit</dt>
          <dd className="font-medium text-[#061B31] tabular-nums">
            {formatRupiah(calculationResult.totalHpp)}
          </dd>
        </div>

        <div className="py-2.5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#556375]">
              Total Potongan Platform ({formatPercent(calculationResult.effectiveFeePercent)})
            </dt>
            <dd className="font-medium text-[#061B31] tabular-nums">
              -{formatRupiah(calculationResult.totalPlatformFee)}
            </dd>
          </div>
          <div className="mt-2 space-y-1 border-l-2 border-[#B9B9F9] pl-3 text-[13px] text-[#556375]">
            <div className="flex items-center justify-between gap-2">
              <span>Admin Dasar</span>
              <span className="tabular-nums">{formatRupiah(feeBreakdown.adminFee)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <span>Biaya Program</span>
                {feeBreakdown.programFeeCapApplied ? (
                  <span className="font-mono-token rounded-full border border-[#B9B9F9] bg-[#F4F2FF] px-2 py-0.5 text-[11px] font-medium text-[#533AFD]">
                    Maks. Cap
                  </span>
                ) : null}
              </span>
              <span className="tabular-nums">{formatRupiah(feeBreakdown.programFee)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Biaya Proses Pesanan</span>
              <span className="tabular-nums">{formatRupiah(feeBreakdown.fixedOrderFee)}</span>
            </div>
            {marketplaceConfig.includePph22 || feeBreakdown.pph22Fee > 0 ? (
              <div className="flex items-center justify-between gap-2">
                <span>PPh Pasal 22 (0,5%)</span>
                <span className="tabular-nums">{formatRupiah(feeBreakdown.pph22Fee)}</span>
              </div>
            ) : null}
            {feeBreakdown.customPercentFee > 0 || feeBreakdown.customFixedFee > 0 ? (
              <div className="flex items-center justify-between gap-2">
                <span>Biaya Tambahan Kustom</span>
                <span className="tabular-nums">
                  {formatRupiah(feeBreakdown.customPercentFee + feeBreakdown.customFixedFee)}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="font-medium text-[#061B31]">Dana Bersih Masuk Saldo</dt>
          <dd className="font-mono-token font-medium text-[#061B31] tabular-nums">
            {formatRupiah(calculationResult.netPayout)}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={onSaveSku}
          className="inline-flex min-h-[48px] min-w-[180px] flex-1 items-center justify-center gap-2 rounded-[4px] bg-[#533AFD] px-6 text-[15px] font-normal text-white transition-colors hover:bg-[#4329E8] active:bg-[#3820D1]"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{editingSkuId ? 'Perbarui SKU' : 'Simpan ke Daftar SKU'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyClick}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-[#533AFD] bg-white px-5 text-[15px] font-normal text-[#533AFD] transition-colors hover:bg-[#F4F2FF] active:bg-[#EBE7FF]"
        >
          {copyState === 'copied' ? (
            <Check className="h-4 w-4 text-[#0F7B4E]" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {copyState === 'copying'
              ? 'Menyalin...'
              : copyState === 'copied'
                ? 'Tersalin'
                : 'Salin Rincian'}
          </span>
        </button>

        {isTargetMode && calculationResult.recommendedSellingPrice > 0 ? (
          <button
            type="button"
            onClick={onApplyRecommendedPrice}
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[4px] border border-[#533AFD] bg-white px-5 text-[15px] font-normal text-[#533AFD] transition-colors hover:bg-[#F4F2FF]"
          >
            <span>Uji di Cek Profit</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}

        <button
          type="button"
          onClick={onResetForm}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[4px] border border-[#738297]/80 bg-white px-4 text-[14px] font-normal text-[#061B31] transition-colors hover:border-[#061B31] hover:bg-[#F6F9FC]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </section>
  );
}
