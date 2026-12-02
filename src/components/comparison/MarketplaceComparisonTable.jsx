import { CALCULATION_MODES } from '../../constants/marketplacePresets.js';
import { formatPercent, formatRupiah } from '../../utils/formatters.js';

function getStatusTextClass(code) {
  if (code === 'loss') {
    return 'text-[#B91C1C]';
  }
  if (code === 'thin') {
    return 'text-[#9A4D00]';
  }
  return 'text-[#0F7B4E]';
}

/**
 * FR-4: Tabel komparasi berdampingan lintas Shopee, Tokopedia/TikTok Shop, dan Preset Kustom.
 */
export default function MarketplaceComparisonTable({
  comparisonList,
  activePresetId,
  mode,
  hppSummary,
  sellingPrice,
  targetValue,
  onSelectPreset,
}) {
  const isTargetMode = mode === CALCULATION_MODES.TARGET_PRICE;
  const hasComparableInput = isTargetMode
    ? hppSummary.totalHpp > 0 || Number(targetValue) > 0
    : Number(sellingPrice) > 0;

  return (
    <section id="komparasi" aria-labelledby="komparasi-heading" className="space-y-4">
      <div>
        <h2
          id="komparasi-heading"
          className="text-[26px] font-light leading-[32px] tracking-[-0.02em] text-[#061B31] sm:text-[32px] sm:leading-[36px]"
        >
          Komparasi Lintas Marketplace
        </h2>
        <p className="mt-1.5 text-[15px] font-light leading-[22px] text-[#556375]">
          {isTargetMode
            ? 'Perbandingan harga jual minimum dari satu data HPP dan target laba yang sama.'
            : 'Perbandingan laba bersih dan margin dari satu data HPP serta harga jual yang sama.'}
        </p>
      </div>

      {!hasComparableInput ? (
        <div className="rounded-[6px] border border-dashed border-[#B9B9F9] bg-[#F6F9FC] p-5 text-[14px] font-light leading-[22px] text-[#556375]">
          Isi {isTargetMode ? 'HPP atau target laba' : 'harga jual produk'} pada kalkulator di atas untuk melihat perbandingan profitabilitas antar platform secara langsung.
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-[6px] border border-[#E5EDF5] bg-white md:block">
            <table className="w-full border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-[#E5EDF5] bg-[#F6F9FC] text-[12px] font-medium text-[#556375]">
                  <th scope="col" className="px-4 py-3.5">
                    Platform
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Tarif Efektif
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Total Potongan
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    {isTargetMode ? 'Rekomendasi Harga' : 'Harga Dasar'}
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Laba Bersih
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Margin
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EDF5]">
                {comparisonList.map((entry) => {
                  const isActive = entry.presetId === activePresetId;
                  const res = entry.result;

                  return (
                    <tr
                      key={entry.presetId}
                      className={entry.isBest ? 'bg-[#F4F2FF]' : 'hover:bg-[#F6F9FC]'}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-[#061B31]">{entry.platformName}</span>
                          {entry.isBest ? (
                            <span className="rounded-full border border-[#B9B9F9] bg-white px-2.5 py-0.5 text-[12px] font-medium text-[#533AFD]">
                              {isTargetMode ? 'Harga Terendah' : 'Margin Tertinggi'}
                            </span>
                          ) : null}
                        </div>
                      </td>

                      {!res.isValid ? (
                        <td colSpan={6} className="px-4 py-3.5 text-[13px] text-[#B91C1C]">
                          {res.errorMessage}
                        </td>
                      ) : (
                        <>
                          <td className="px-4 py-3.5 text-right text-[#556375] tabular-nums">
                            {formatPercent(res.effectiveFeePercent)}
                          </td>
                          <td className="px-4 py-3.5 text-right text-[#061B31] tabular-nums">
                            {formatRupiah(res.totalPlatformFee)}
                          </td>
                          <td className="px-4 py-3.5 text-right font-medium text-[#061B31] tabular-nums">
                            {formatRupiah(
                              isTargetMode ? res.recommendedSellingPrice : res.netSellingPrice,
                            )}
                          </td>
                          <td
                            className={`px-4 py-3.5 text-right font-medium tabular-nums ${getStatusTextClass(
                              res.marginStatus.code,
                            )}`}
                          >
                            {formatRupiah(res.netProfit)}
                          </td>
                          <td
                            className={`px-4 py-3.5 text-right font-medium tabular-nums ${getStatusTextClass(
                              res.marginStatus.code,
                            )}`}
                          >
                            {formatPercent(res.netMarginPercent)}
                          </td>
                          <td
                            className={`px-4 py-3.5 text-[13px] font-medium ${getStatusTextClass(
                              res.marginStatus.code,
                            )}`}
                          >
                            {res.marginStatus.label}
                          </td>
                        </>
                      )}

                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectPreset(entry.presetId)}
                          aria-pressed={isActive}
                          className={`inline-flex min-h-[44px] items-center justify-center rounded-[4px] border px-3.5 text-[13px] font-medium transition-colors ${
                            isActive
                              ? 'border-[#533AFD] bg-[#533AFD] text-white hover:bg-[#4329E8]'
                              : 'border-[#533AFD] bg-white text-[#533AFD] hover:bg-[#F4F2FF]'
                          }`}
                        >
                          {isActive ? 'Aktif' : 'Gunakan'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {comparisonList.map((entry) => {
              const isActive = entry.presetId === activePresetId;
              const res = entry.result;

              return (
                <article
                  key={entry.presetId}
                  className={`rounded-[6px] border p-5 ${
                    entry.isBest
                      ? 'border-[#533AFD] bg-[#F4F2FF]'
                      : 'border-[#E5EDF5] bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[15px] font-medium text-[#061B31]">
                      {entry.platformName}
                    </h3>
                    {entry.isBest ? (
                      <span className="rounded-full border border-[#B9B9F9] bg-white px-2.5 py-0.5 text-[12px] font-medium text-[#533AFD]">
                        {isTargetMode ? 'Harga Terendah' : 'Margin Tertinggi'}
                      </span>
                    ) : null}
                  </div>

                  {!res.isValid ? (
                    <p className="mt-3 text-[13px] text-[#B91C1C]">{res.errorMessage}</p>
                  ) : (
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
                      <div>
                        <dt className="text-[#556375]">
                          {isTargetMode ? 'Rekomendasi Harga' : 'Harga Dasar'}
                        </dt>
                        <dd className="font-medium text-[#061B31] tabular-nums">
                          {formatRupiah(
                            isTargetMode ? res.recommendedSellingPrice : res.netSellingPrice,
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#556375]">Total Potongan</dt>
                        <dd className="font-medium text-[#061B31] tabular-nums">
                          {formatRupiah(res.totalPlatformFee)} ({formatPercent(res.effectiveFeePercent)})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#556375]">Laba Bersih</dt>
                        <dd
                          className={`font-medium tabular-nums ${getStatusTextClass(
                            res.marginStatus.code,
                          )}`}
                        >
                          {formatRupiah(res.netProfit)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#556375]">Margin &amp; Status</dt>
                        <dd
                          className={`font-medium tabular-nums ${getStatusTextClass(
                            res.marginStatus.code,
                          )}`}
                        >
                          {formatPercent(res.netMarginPercent)} ({res.marginStatus.label})
                        </dd>
                      </div>
                    </dl>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectPreset(entry.presetId)}
                    aria-pressed={isActive}
                    className={`mt-4 flex min-h-[44px] w-full items-center justify-center rounded-[4px] border px-4 text-[14px] font-medium transition-colors ${
                      isActive
                        ? 'border-[#533AFD] bg-[#533AFD] text-white'
                        : 'border-[#533AFD] bg-white text-[#533AFD] hover:bg-[#F4F2FF]'
                    }`}
                  >
                    {isActive ? 'Platform Sedang Aktif' : 'Gunakan Platform Ini'}
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
