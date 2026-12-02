import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CALCULATION_MODES } from '../../constants/marketplacePresets.js';
import { formatPercent, formatRupiah } from '../../utils/formatters.js';

const SEGMENT_COLORS = {
  hpp: '#061B31',
  platformFee: '#533AFD',
  netProfit: '#0F7B4E',
};

function ChartTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const item = payload[0]?.payload;
  if (!item) {
    return null;
  }

  return (
    <div className="rounded-[6px] border border-[#E5EDF5] bg-white px-3 py-2 text-[13px] text-[#061B31]">
      <p className="font-medium">{item.label}</p>
      <p className="mt-0.5 text-[#556375] tabular-nums">
        {formatRupiah(item.value)} ({formatPercent(item.sharePercent)})
      </p>
    </div>
  );
}

/**
 * Donut Chart proporsi Harga Jual: Total HPP, Biaya Marketplace, dan Laba Bersih.
 */
export default function ProfitDonutChart({ calculationResult }) {
  const isTargetMode = calculationResult.mode === CALCULATION_MODES.TARGET_PRICE;
  const hasActiveChart =
    calculationResult.isValid &&
    Array.isArray(calculationResult.chartData) &&
    calculationResult.chartData.length > 0 &&
    !(isTargetMode && calculationResult.totalHpp === 0 && calculationResult.targetValue === 0) &&
    calculationResult.netSellingPrice > 0;

  return (
    <section
      aria-labelledby="chart-heading"
      className="rounded-[6px] border border-[#E5EDF5] bg-white p-5"
    >
      <h2
        id="chart-heading"
        className="text-[16px] font-normal leading-[22px] tracking-[-0.01em] text-[#061B31]"
      >
        Proporsi Harga Jual: Modal, Potongan, dan Laba
      </h2>

      {!hasActiveChart ? (
        <div className="mt-4 rounded-[6px] border border-dashed border-[#B9B9F9] bg-[#F6F9FC] p-5 text-[13px] font-light leading-[20px] text-[#556375]">
          Grafik proporsi akan tampil otomatis setelah harga jual atau target laba diisi dan menghasilkan nilai lebih dari Rp0.
        </div>
      ) : (
        <div className="mt-3">
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={calculationResult.chartData}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={2}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {calculationResult.chartData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={SEGMENT_COLORS[entry.id] || '#556375'}
                    />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="mt-2 divide-y divide-[#E5EDF5] text-[13px]">
            {calculationResult.chartData.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2"
              >
                <span className="flex items-center gap-2 text-[#061B31]">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: SEGMENT_COLORS[item.id] || '#556375' }}
                  />
                  <span>{item.label}</span>
                </span>
                <span className="text-[#556375] tabular-nums">
                  <strong className="font-medium text-[#061B31]">
                    {formatRupiah(item.value)}
                  </strong>{' '}
                  ({formatPercent(item.sharePercent)})
                </span>
              </li>
            ))}
          </ul>

          {calculationResult.netProfit < 0 ? (
            <p className="mt-2.5 rounded-[4px] border border-[#D73A31]/50 bg-[#FEF2F2] px-3 py-2 text-[12px] leading-[18px] text-[#B91C1C]">
              Laba Bersih bernilai negatif ({formatRupiah(calculationResult.netProfit)}), sehingga porsi laba pada grafik ditampilkan sebesar 0%.
            </p>
          ) : null}
        </div>
      )}
    </section>
  );
}
