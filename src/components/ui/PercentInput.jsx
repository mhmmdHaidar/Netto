import { useId } from 'react';

/**
 * Input persentase desimal yang mendukung titik maupun koma dan target sentuh 44px.
 */
export default function PercentInput({
  id,
  label,
  value,
  onChange,
  placeholder = '0',
  hint,
  max,
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;

  const handleChange = (event) => {
    let normalized = event.target.value.replace(',', '.').replace(/[^0-9.]/g, '');
    const firstDot = normalized.indexOf('.');
    if (firstDot !== -1) {
      normalized =
        normalized.slice(0, firstDot + 1) +
        normalized.slice(firstDot + 1).replace(/\./g, '');
    }
    if (typeof max === 'number' && normalized !== '' && Number(normalized) > max) {
      normalized = String(max);
    }
    onChange(normalized);
  };

  return (
    <div className="min-w-0">
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-[14px] font-normal leading-[20px] text-[#061B31]"
      >
        {label}
      </label>

      <div className="flex min-h-[44px] items-center rounded-[4px] border border-[#738297]/80 bg-white px-4 transition-colors hover:border-[#533AFD] focus-within:border-[#533AFD] focus-within:ring-2 focus-within:ring-[#533AFD]/20">
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          aria-describedby={hintId}
          className="min-h-[40px] w-full min-w-0 bg-transparent text-[14px] font-normal leading-[20px] text-[#061B31] placeholder:text-[#556375]/70 focus:outline-none tabular-nums"
        />
        <span
          className="ml-2 select-none text-[14px] font-normal text-[#556375]"
          aria-hidden="true"
        >
          %
        </span>
      </div>

      {hint ? (
        <p id={hintId} className="mt-1.5 text-[12px] leading-[18px] text-[#556375]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
