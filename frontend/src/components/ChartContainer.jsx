export default function ChartContainer({ title, subtitle, children, className }) {
  return (
    <div className={`warm-card flex flex-col ${className || ''}`}>
      {(title || subtitle) && (
        <div className="mb-4 pb-2 border-b border-[#E6D5C3]">
          {title && <h4 className="font-serif font-bold text-[#43261B] text-sm">{title}</h4>}
          {subtitle && <p className="text-xs text-[#806A5B] mt-0.5 font-sans">{subtitle}</p>}
        </div>
      )}
      <div className="flex-1 min-h-[200px] flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
