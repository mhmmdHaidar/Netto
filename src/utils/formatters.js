/**
 * Utilitas pemformatan angka, mata uang Rupiah, persentase, dan tanggal (id-ID).
 */

const integerFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * Memformat nilai angka menjadi format Rupiah Indonesia (contoh: Rp99.000, -Rp3.100).
 * @param {number} value
 * @returns {string}
 */
export function formatRupiah(value) {
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : Number(value);
  const safeValue = Number.isFinite(numeric) ? Math.round(numeric) : 0;
  const normalized = Object.is(safeValue, -0) ? 0 : safeValue;
  const formattedAbs = integerFormatter.format(Math.abs(normalized));
  return normalized < 0 ? `-Rp${formattedAbs}` : `Rp${formattedAbs}`;
}

/**
 * Memformat angka bulat dengan pemisah ribuan lokal Indonesia (contoh: 99.000).
 * @param {number} value
 * @returns {string}
 */
export function formatNumber(value) {
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : Number(value);
  const safeValue = Number.isFinite(numeric) ? Math.round(numeric) : 0;
  const normalized = Object.is(safeValue, -0) ? 0 : safeValue;
  return integerFormatter.format(normalized);
}

/**
 * Memformat angka persentase dengan maksimal 2 desimal (contoh: 37,36%).
 * @param {number} value
 * @returns {string}
 */
export function formatPercent(value) {
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : Number(value);
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  const normalized = Object.is(safeValue, -0) ? 0 : safeValue;
  return `${percentFormatter.format(normalized)}%`;
}

/**
 * Memformat string tanggal ISO menjadi tampilan tanggal dan waktu Indonesia.
 * @param {string} isoString
 * @returns {string}
 */
export function formatDateTime(isoString) {
  if (!isoString || typeof isoString !== 'string') {
    return '-';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }
  return dateTimeFormatter.format(date);
}
