import { cn } from '../utils/cn';

export default function AnalysisCard({ title, subtitle, children, action, className }) {
  return (
    <div className={cn("warm-card flex flex-col h-full font-sans", className)}>
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E6D5C3]">
        <div>
          <h3 className="font-serif font-bold text-[#43261B] text-base tracking-tight flex items-center gap-2">
            {title}
          </h3>
          {subtitle && <p className="text-xs text-[#806A5B] mt-0.5">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  );
}
