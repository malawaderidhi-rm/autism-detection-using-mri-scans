import { Network } from 'lucide-react';

export default function Heatmap({ subjectId }) {
  const sampleROIs = [
    "Frontal Pole", "Insula", "Cingulate", "Occipital",
    "Parietal", "Temporal", "Hippocampus", "Amygdala", "Thalamus", "Brainstem"
  ];

  return (
    <div className="space-y-3 font-sans">
      <div className="flex items-center justify-between text-xs text-[#806A5B]">
        <span className="flex items-center gap-1.5 text-[#6F3E2A] font-bold">
          <Network className="w-3.5 h-3.5 text-[#B8795D]" />
          Fisher-z Functional Connectivity (62 ROIs)
        </span>
        <span className="font-mono">Subject: {subjectId}</span>
      </div>

      {/* Grid Heatmap Container */}
      <div className="bg-[#FBF7F0] p-5 rounded-2xl border border-[#E6D5C3] flex flex-col items-center justify-center shadow-xs">
        <div className="grid grid-cols-10 gap-1.5 w-full max-w-[360px] aspect-square p-3 bg-[#FFF9F0] rounded-2xl border border-[#E6D5C3] shadow-inner">
          {Array.from({ length: 100 }).map((_, idx) => {
            const row = Math.floor(idx / 10);
            const col = idx % 10;
            const isDiag = row === col;
            const val = isDiag ? 0 : Math.sin(row * 1.5 + col * 2.1) * 0.5 + 0.5;
            
            // Warm medical heatmap palette: cream -> soft orange -> terracotta -> dark brown
            const bgClass = isDiag
              ? 'bg-[#E6D5C3]'
              : val > 0.75
              ? 'bg-[#6F3E2A]'
              : val > 0.5
              ? 'bg-[#B8795D]'
              : val > 0.25
              ? 'bg-[#D89A72]'
              : 'bg-[#F2E7D8]';

            return (
              <div
                key={idx}
                title={`${sampleROIs[row]} - ${sampleROIs[col]}`}
                className={`w-full h-full rounded-[3px] transition-transform hover:scale-115 cursor-pointer shadow-2xs ${bgClass}`}
              />
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-between w-full max-w-[360px] text-[10px] text-[#806A5B] font-semibold mt-3.5 px-1">
          <span>-1.0 (Low FC)</span>
          <div className="h-2 w-36 bg-gradient-to-r from-[#F2E7D8] via-[#D89A72] to-[#6F3E2A] rounded-full border border-[#E6D5C3]" />
          <span>+1.5 (High FC)</span>
        </div>
      </div>
    </div>
  );
}
