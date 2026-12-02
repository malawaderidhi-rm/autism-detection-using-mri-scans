export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h2 className="text-2xl font-serif font-bold text-[#43261B] tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-[#806A5B] mt-1 font-sans">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center space-x-3">{actions}</div>}
    </div>
  );
}
