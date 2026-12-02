import { cn } from '../utils/cn';

export default function MetricCard({ title, value, subtext, icon: Icon, badge, className }) {
  return (
    <div className={cn("warm-card flex flex-col justify-between space-y-3", className)}>
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[#8A5A43] uppercase tracking-wider flex items-center gap-1.5 font-sans">
            {Icon && <Icon className="w-4 h-4 text-[#B8795D]" />}
            {title}
          </span>
          {badge && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg border bg-[#FBF7F0] text-[#6F3E2A] border-[#E6D5C3]">
              {badge}
            </span>
          )}
        </div>
        <div className="text-2xl font-bold text-[#43261B] tracking-tight my-1 font-serif">
          {value}
        </div>
      </div>
      {subtext && <div className="text-xs text-[#806A5B] leading-relaxed font-sans">{subtext}</div>}
    </div>
  );
}
