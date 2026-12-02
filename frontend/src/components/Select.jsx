import { cn } from '../utils/cn';

export default function Select({ value, onChange, options = [], className, disabled = false }) {
  return (
    <select
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={cn(
        "w-full bg-[#FFF9F0] text-[#43261B] border border-[#E6D5C3] rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-[#B8795D] focus:ring-1 focus:ring-[#B8795D] disabled:opacity-50 transition-all shadow-2xs cursor-pointer",
        className
      )}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-[#FFF9F0] text-[#43261B]">
          {opt.label || opt.value}
        </option>
      ))}
    </select>
  );
}
