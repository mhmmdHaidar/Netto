import { useId } from 'react';

/**
 * Input nominal Rupiah dengan sanitasi digit dan target sentuh minimal 44px.
 */
export default function CurrencyInput({
  id,
  label,
  value,
  onChange,
  placeholder = '0',
  hint,
  required = false,
  optionalLabel = false,
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;

  const handleChange = (event) => {
    const raw = event.target.value;
    const digitsOnly = raw.replace(/\D/g, '');
    onChange(digitsOnly);
  };

  return (
    <div className="min-w-0">
      <label
        htmlFor={inputId}
        className="mb-1.5 flex items-center justify-between gap-2 text-[14px] font-normal leading-[20px] text-[#061B31]"
      >
        <span>
          {label}
          {required ? (
            <span className="ml-1 text-[#533AFD]" aria-hidden="true">
              *
            </span>
          ) : null}
        </span>
        {optionalLabel ? (
          <span className="text-[12px] font-normal text-[#556375]">Opsional</span>
        ) : null}
      </label>

      <div className="flex min-h-[44px] items-center rounded-[4px] border border-[#738297]/80 bg-white px-4 transition-colors hover:border-[#533AFD] focus-within:border-[#533AFD] focus-within:ring-2 focus-within:ring-[#533AFD]/20">
        <span
          className="mr-2 select-none text-[14px] font-normal text-[#556375]"
          aria-hidden="true"
        >
          Rp
        </span>
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          aria-describedby={hintId}
          className="min-h-[40px] w-full min-w-0 bg-transparent text-[14px] font-normal leading-[20px] text-[#061B31] placeholder:text-[#556375]/70 focus:outline-none tabular-nums"
        />
      </div>

      {hint ? (
        <p id={hintId} className="mt-1.5 text-[12px] leading-[18px] text-[#556375]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
