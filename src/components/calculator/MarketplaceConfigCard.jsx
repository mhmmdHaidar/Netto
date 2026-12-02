import { Check, RotateCcw } from 'lucide-react';
import { MARKETPLACE_PRESETS } from '../../constants/marketplacePresets.js';
import CurrencyInput from '../ui/CurrencyInput.jsx';
import PercentInput from '../ui/PercentInput.jsx';

/**
 * FR-2: Preset & kustomisasi tarif potongan marketplace, cap program, PPh 22, dan biaya kustom.
 */
export default function MarketplaceConfigCard({
  activePresetId,
  onSelectPreset,
  config,
  onFieldChange,
  onResetPreset,
}) {
  return (
    <section
      aria-labelledby="marketplace-heading"
      className="rounded-[6px] border border-[#E5EDF5] bg-white p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="marketplace-heading"
            className="text-[18px] font-normal leading-[24px] tracking-[-0.01em] text-[#061B31]"
          >
            2. Potongan Marketplace
          </h2>
          <p className="mt-0.5 text-[14px] font-light leading-[20px] text-[#556375]">
            Preset tarif 2026 yang dapat disesuaikan manual per toko.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetPreset}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] px-2.5 text-[14px] font-normal text-[#533AFD] transition-colors hover:bg-[#F4F2FF]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Preset</span>
        </button>
      </div>

      <div className="space-y-4">
        <div role="group" aria-label="Pilih preset marketplace" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {MARKETPLACE_PRESETS.map((preset) => {
            const isSelected = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectPreset(preset.id)}
                className={`flex min-h-[44px] items-center justify-between gap-2 rounded-[4px] border px-3.5 py-2 text-left transition-colors ${
                  isSelected
                    ? 'border-[#533AFD] bg-[#F4F2FF] font-medium text-[#061B31]'
                    : 'border-[#738297]/60 bg-white font-normal text-[#061B31] hover:border-[#533AFD] hover:bg-[#F6F9FC]'
                }`}
              >
                <span className="truncate text-[13px] leading-[18px]">
                  {preset.shortName}
                </span>
                {isSelected ? (
                  <Check className="h-4 w-4 shrink-0 text-[#533AFD]" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <PercentInput
            id="mp-admin-fee"
            label={`Biaya Admin Dasar (${config.adminFeeLabel || 'Komisi'})`}
            value={String(config.adminFeePercent ?? '')}
            onChange={(val) => onFieldChange('adminFeePercent', val)}
            max={100}
          />
          <PercentInput
            id="mp-program-fee"
            label={`Biaya Program (${config.programFeeLabel || 'Dinamis'})`}
            value={String(config.programFeePercent ?? '')}
            onChange={(val) => onFieldChange('programFeePercent', val)}
            max={100}
          />
          <CurrencyInput
            id="mp-program-cap"
            label="Batas Maks. Biaya Program"
            value={String(config.programFeeCap ?? '')}
            onChange={(val) => onFieldChange('programFeeCap', val)}
            hint="Isi 0 atau kosong jika tanpa batas maksimal."
          />
          <CurrencyInput
            id="mp-fixed-order-fee"
            label="Biaya Proses Pesanan"
            value={String(config.fixedOrderFee ?? '')}
            onChange={(val) => onFieldChange('fixedOrderFee', val)}
            hint="Biaya tetap per pesanan selesai."
          />
        </div>

        <div className="rounded-[4px] border border-[#E5EDF5] bg-[#F6F9FC] px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span id="pph22-label" className="block text-[14px] font-normal text-[#061B31]">
                PPh Pasal 22 (0,5%)
              </span>
              <span className="block text-[12px] leading-[18px] text-[#556375]">
                Aktifkan sesuai status pemotongan pajak toko Anda.
              </span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={Boolean(config.includePph22)}
              aria-labelledby="pph22-label"
              onClick={() => onFieldChange('includePph22', !config.includePph22)}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[4px] border px-3.5 text-[13px] font-medium transition-colors ${
                config.includePph22
                  ? 'border-[#533AFD] bg-[#533AFD] text-white hover:bg-[#4329E8]'
                  : 'border-[#738297]/80 bg-white text-[#061B31] hover:border-[#533AFD] hover:text-[#533AFD]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  config.includePph22 ? 'bg-white' : 'bg-[#738297]'
                }`}
              />
              <span>{config.includePph22 ? 'Aktif' : 'Nonaktif'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <PercentInput
            id="mp-custom-percent"
            label="Biaya Tambahan Kustom (%)"
            value={String(config.customFeePercent ?? '')}
            onChange={(val) => onFieldChange('customFeePercent', val)}
            hint="Misal: layanan Pre-Order 3% atau komisi afiliasi."
            max={100}
          />
          <CurrencyInput
            id="mp-custom-fixed"
            label="Biaya Tambahan Kustom (Rp)"
            value={String(config.customFeeFixed ?? '')}
            onChange={(val) => onFieldChange('customFeeFixed', val)}
            optionalLabel
          />
        </div>
      </div>
    </section>
  );
}
