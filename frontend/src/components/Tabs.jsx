import { cn } from '../utils/cn';

export default function Tabs({ tabs = [], activeTab, onChange, className }) {
  return (
    <div className={cn("flex space-x-1 bg-[#F2E7D8]/60 p-1.5 rounded-xl border border-[#E6D5C3]", className)}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex-1 py-1.5 px-3 text-xs font-semibold rounded-lg transition-all text-center cursor-pointer",
              isActive
                ? "bg-[#6F3E2A] text-[#FFF9F0] shadow-xs"
                : "text-[#806A5B] hover:text-[#43261B] hover:bg-[#FFF9F0]/60"
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
