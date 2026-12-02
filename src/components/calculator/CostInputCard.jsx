import { formatRupiah } from '../../utils/formatters.js';
import CurrencyInput from '../ui/CurrencyInput.jsx';

/**
 * FR-1: Formulir rincian modal (HPP & biaya operasional) dengan total real-time.
 */
export default function CostInputCard({
  productName,
  onProductNameChange,
  costs,
  onCostChange,
  hppSummary,
  editingSkuId,
}) {
  return (
    <section
      aria-labelledby="cost-heading"
      className="rounded-[6px] border border-[#E5EDF5] bg-white p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="cost-heading"
            className="text-[18px] font-normal leading-[24px] tracking-[-0.01em] text-[#061B31]"
          >
            1. Rincian Modal (HPP &amp; Operasional)
          </h2>
          <p className="mt-0.5 text-[14px] font-light leading-[20px] text-[#556375]">
            Masukkan biaya per unit produk sebelum potongan marketplace.
          </p>
        </div>
        {editingSkuId ? (
          <span className="font-mono-token rounded-full border border-[#B9B9F9] bg-[#F4F2FF] px-2.5 py-0.5 text-[12px] font-medium text-[#533AFD]">
            Mode Edit SKU
          </span>
        ) : null}
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="sku-product-name"
            className="mb-1.5 flex items-center justify-between gap-2 text-[14px] font-normal leading-[20px] text-[#061B31]"
          >
            <span>Nama Produk / SKU</span>
            <span className="text-[12px] font-normal text-[#556375]">Opsional</span>
          </label>
          <input
            id="sku-product-name"
            type="text"
            value={productName}
            onChange={(event) => onProductNameChange(event.target.value)}
            placeholder="Contoh: Kaos Cotton Combed 24s"
            className="min-h-[44px] w-full rounded-[4px] border border-[#738297]/80 bg-white px-4 text-[14px] font-normal leading-[20px] text-[#061B31] transition-colors placeholder:text-[#556375]/70 hover:border-[#533AFD] focus:border-[#533AFD] focus:outline-none focus:ring-2 focus:ring-[#533AFD]/20"
          />
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <CurrencyInput
            id="cost-base"
            label="Harga Beli / Produksi"
            value={costs.baseCost}
            onChange={(val) => onCostChange('baseCost', val)}
            required
          />
          <CurrencyInput
            id="cost-packaging"
            label="Biaya Kemasan"
            value={costs.packagingCost}
            onChange={(val) => onCostChange('packagingCost', val)}
            optionalLabel
          />
          <CurrencyInput
            id="cost-operational"
            label="Operasional Lainnya"
            value={costs.operationalCost}
            onChange={(val) => onCostChange('operationalCost', val)}
            optionalLabel
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[#E5EDF5] bg-[#F6F9FC] px-4 py-3">
          <span className="text-[14px] font-normal text-[#556375]">Total HPP per Unit</span>
          <span className="font-mono-token text-[16px] font-medium text-[#061B31] tabular-nums">
            {formatRupiah(hppSummary.totalHpp)}
          </span>
        </div>
      </div>
    </section>
  );
}
