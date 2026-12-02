import { cn } from '../utils/cn';

export default function Slider({ min = 1, max = 128, step = 1, value, onChange, label, unit = '', className }) {
  return (
    <div className={cn("space-y-1.5 font-sans", className)}>
      {label && (
        <div className="flex justify-between text-xs">
          <span className="text-[#806A5B] font-medium">{label}</span>
          <span className="text-[#6F3E2A] font-bold">{value} {unit}</span>
        </div>
      )}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        className="w-full h-1.5 bg-[#E6D5C3] rounded-lg appearance-none cursor-pointer accent-[#6F3E2A] focus:outline-none"
      />
    </div>
  );
}
