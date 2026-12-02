import {
  CALCULATION_MODES,
  ROUNDING_OPTIONS,
  TARGET_TYPES,
} from '../../constants/marketplacePresets.js';
import CurrencyInput from '../ui/CurrencyInput.jsx';
import PercentInput from '../ui/PercentInput.jsx';

/**
 * FR-3: Tab berpindah antara Mode Cek Profit dan Mode Rekomendasi Harga Jual.
 */
export default function CalculationModeTabs({
  mode,
  onModeChange,
  sellingPrice,
  onSellingPriceChange,
  sellerDiscount,
  onSellerDiscountChange,
  targetType,
  onTargetTypeChange,
  targetValue,
  onTargetValueChange,
  roundingOption,
  onRoundingOptionChange,
}) {
  const isProfitCheck = mode === CALCULATION_MODES.PROFIT_CHECK;

  const handleTabKeyDown = (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      onModeChange(
        isProfitCheck ? CALCULATION_MODES.TARGET_PRICE : CALCULATION_MODES.PROFIT_CHECK,
      );
    }
  };

  return (
    <section
      aria-labelledby="mode-heading"
      className="rounded-[6px] border border-[#E5EDF5] bg-white p-5"
    >
      <div className="mb-4">
        <h2
          id="mode-heading"
          className="text-[18px] font-normal leading-[24px] tracking-[-0.01em] text-[#061B31]"
        >
          3. Mode Kalkulasi
        </h2>
        <p className="mt-0.5 text-[14px] font-light leading-[20px] text-[#556375]">
          Uji profit harga jual saat ini atau hitung harga jual minimum dari target laba.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Pilih mode kalkulasi"
        className="mb-4 grid grid-cols-2 gap-1 rounded-[6px] border border-[#E5EDF5] bg-[#F6F9FC] p-1"
      >
        <button
          id="tab-profit-check"
          type="button"
          role="tab"
          aria-selected={isProfitCheck}
          aria-controls="panel-profit-check"
          onClick={() => onModeChange(CALCULATION_MODES.PROFIT_CHECK)}
          onKeyDown={handleTabKeyDown}
          className={`min-h-[44px] rounded-[4px] px-3 text-[14px] transition-colors ${
            isProfitCheck
              ? 'border border-[#533AFD]/40 bg-white font-medium text-[#533AFD]'
              : 'border border-transparent bg-transparent font-normal text-[#556375] hover:text-[#061B31]'
          }`}
        >
          Cek Profit
        </button>

        <button
          id="tab-target-price"
          type="button"
          role="tab"
          aria-selected={!isProfitCheck}
          aria-controls="panel-target-price"
          onClick={() => onModeChange(CALCULATION_MODES.TARGET_PRICE)}
          onKeyDown={handleTabKeyDown}
          className={`min-h-[44px] rounded-[4px] px-3 text-[14px] transition-colors ${
            !isProfitCheck
              ? 'border border-[#533AFD]/40 bg-white font-medium text-[#533AFD]'
              : 'border border-transparent bg-transparent font-normal text-[#556375] hover:text-[#061B31]'
          }`}
        >
          Rekomendasi Harga
        </button>
      </div>

      {isProfitCheck ? (
        <div
          id="panel-profit-check"
          role="tabpanel"
          aria-labelledby="tab-profit-check"
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
        >
          <CurrencyInput
            id="input-selling-price"
            label="Harga Jual Produk"
            value={sellingPrice}
            onChange={onSellingPriceChange}
            required
          />
          <CurrencyInput
            id="input-seller-discount"
            label="Diskon / Voucher Penjual"
            value={sellerDiscount}
            onChange={onSellerDiscountChange}
            hint="Promo yang ditanggung toko sendiri."
            optionalLabel
          />
        </div>
      ) : (
        <div
          id="panel-target-price"
          role="tabpanel"
          aria-labelledby="tab-target-price"
          className="space-y-4"
        >
          <div>
            <span className="mb-1.5 block text-[14px] font-normal text-[#061B31]">
              Jenis Target Laba
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={targetType === TARGET_TYPES.NOMINAL}
                onClick={() => onTargetTypeChange(TARGET_TYPES.NOMINAL)}
                className={`min-h-[44px] rounded-[4px] border px-3 text-[13px] transition-colors ${
                  targetType === TARGET_TYPES.NOMINAL
                    ? 'border-[#533AFD] bg-[#F4F2FF] font-medium text-[#533AFD]'
                    : 'border-[#738297]/60 bg-white font-normal text-[#061B31] hover:border-[#533AFD] hover:bg-[#F6F9FC]'
                }`}
              >
                Target Laba (Rp)
              </button>
              <button
                type="button"
                aria-pressed={targetType === TARGET_TYPES.MARGIN}
                onClick={() => onTargetTypeChange(TARGET_TYPES.MARGIN)}
                className={`min-h-[44px] rounded-[4px] border px-3 text-[13px] transition-colors ${
                  targetType === TARGET_TYPES.MARGIN
                    ? 'border-[#533AFD] bg-[#F4F2FF] font-medium text-[#533AFD]'
                    : 'border-[#738297]/60 bg-white font-normal text-[#061B31] hover:border-[#533AFD] hover:bg-[#F6F9FC]'
                }`}
              >
                Target Margin (%)
              </button>
            </div>
          </div>

          {targetType === TARGET_TYPES.NOMINAL ? (
            <CurrencyInput
              id="input-target-nominal"
              label="Target Laba Bersih per Unit"
              value={targetValue}
              onChange={onTargetValueChange}
              placeholder="15000"
              required
            />
          ) : (
            <PercentInput
              id="input-target-margin"
              label="Target Margin Bersih"
              value={targetValue}
              onChange={onTargetValueChange}
              placeholder="20"
              hint="Persentase laba bersih terhadap harga jual."
            />
          )}

          <div>
            <span className="mb-1.5 block text-[14px] font-normal text-[#061B31]">
              Pembulatan Harga Otomatis
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {ROUNDING_OPTIONS.map((opt) => {
                const active = roundingOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onRoundingOptionChange(opt.id)}
                    className={`min-h-[44px] rounded-[4px] border px-3 text-[13px] transition-colors ${
                      active
                        ? 'border-[#533AFD] bg-[#F4F2FF] font-medium text-[#533AFD]'
                        : 'border-[#738297]/60 bg-white font-normal text-[#061B31] hover:border-[#533AFD] hover:bg-[#F6F9FC]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
