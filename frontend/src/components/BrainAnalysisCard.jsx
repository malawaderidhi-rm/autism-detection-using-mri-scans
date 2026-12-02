import { Brain, Network } from 'lucide-react';

export default function BrainAnalysisCard({ gradCamData = [], subjectId = '28855' }) {
  // Regional volume measurements matching authentic neuroimaging structure
  const volumeData = [
    { region: 'Frontal Cortex', volume: 6142 },
    { region: 'Temporal Cortex', volume: 5831 },
    { region: 'Parietal Cortex', volume: 4811 },
    { region: 'Hippocampus', volume: 2742 },
    { region: 'Amygdala', volume: 1721 },
    { region: 'Insula', volume: 2311 },
  ];

  // 7x7 Functional connectivity matrix values (warm gradient)
  const fcMatrixValues = [
    [0.95, 0.35, 0.42, 0.28, 0.15, 0.52, 0.88],
    [0.35, 0.92, 0.65, 0.45, 0.72, 0.84, 0.95],
    [0.42, 0.65, 0.88, 0.32, 0.58, 0.75, 0.98],
    [0.28, 0.45, 0.32, 0.85, 0.62, 0.48, 0.92],
    [0.15, 0.72, 0.58, 0.62, 0.91, 0.38, 0.89],
    [0.52, 0.84, 0.75, 0.48, 0.38, 0.94, 0.99],
    [0.88, 0.95, 0.98, 0.92, 0.89, 0.99, 1.00]
  ];

  // Warm color mapping function (cream -> amber -> terracotta -> espresso)
  const getCellColor = (val) => {
    if (val >= 0.90) return 'bg-[#6F3E2A] text-white'; // Deep terracotta
    if (val >= 0.75) return 'bg-[#8E4830] text-white'; // Rich brown
    if (val >= 0.60) return 'bg-[#B8795D] text-white'; // Amber brown
    if (val >= 0.45) return 'bg-[#D89A72] text-[#43261B]'; // Soft amber
    if (val >= 0.30) return 'bg-[#E6C2A6] text-[#43261B]'; // Warm tan
    return 'bg-[#F2E7D8] text-[#543729]'; // Soft cream
  };

  return (
    <div className="warm-card flex flex-col justify-between h-full space-y-3 font-sans">
      {/* 1. Header */}
      <div className="flex items-center justify-between border-b border-[#E6D5C3] pb-2.5">
        <div className="flex items-center space-x-2">
          <Brain className="w-4 h-4 text-[#6F3E2A]" />
          <span className="text-[11px] font-bold text-[#806A5B] tracking-wider uppercase">
            BRAIN ANALYSIS
          </span>
        </div>
        <span className="text-[10px] font-mono text-[#806A5B] bg-[#FAF3E8] px-2 py-0.5 rounded border border-[#E6D5C3]">
          Subject: {subjectId}
        </span>
      </div>

      {/* 2. Dual Panel: Structural Analysis (Left) vs Functional Connectivity (Right) */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 flex-1 items-stretch">
        
        {/* LEFT COLUMN: Structural Analysis */}
        <div className="sm:col-span-6 flex flex-col justify-between space-y-2 bg-[#FAF3E8]/80 p-2.5 rounded-2xl border border-[#EFE4D6]">
          <span className="text-xs font-serif font-bold text-[#43261B]">
            Structural Analysis
          </span>

          {/* 3D Brain Grad-CAM artwork */}
          <div className="relative rounded-xl overflow-hidden bg-white border border-[#E6D5C3] p-1.5 flex flex-col items-center justify-center shadow-xs min-h-[145px] group">
            <div className="absolute top-1.5 left-2 z-10 text-[9px] font-mono font-semibold text-[#6F3E2A] bg-[#FFF9F0]/90 px-1.5 py-0.5 rounded border border-[#E6D5C3] shadow-2xs">
              3D Grad-CAM Map
            </div>
            <img
              src="/brain_gradcam_3d.jpg"
              alt="3D Brain Structural Activation"
              className="w-full h-[135px] max-h-[140px] object-contain rounded-lg transition-transform duration-300 group-hover:scale-105 filter drop-shadow-xs"
            />
          </div>

          {/* Regional Volumetric Table */}
          <div className="space-y-1 text-[10px]">
            <div className="flex justify-between font-bold text-[#806A5B] border-b border-[#E6D5C3] pb-1 px-1">
              <span>Region</span>
              <span>Volume (mm³)</span>
            </div>
            {volumeData.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center px-1 text-[#543729] hover:bg-white rounded transition-colors">
                <span className="font-medium truncate">{item.region}</span>
                <span className="font-mono font-bold text-[#43261B]">{item.volume}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Functional Connectivity */}
        <div className="sm:col-span-6 flex flex-col justify-between space-y-2 bg-[#FAF3E8]/80 p-2.5 rounded-2xl border border-[#EFE4D6]">
          <span className="text-xs font-serif font-bold text-[#43261B]">
            Functional Connectivity
          </span>

          {/* Heatmap with Vertical Colorbar */}
          <div className="flex items-center justify-between gap-1.5 flex-1">
            {/* 7x7 Grid */}
            <div className="flex-1 grid grid-cols-7 gap-0.5 p-1 bg-white rounded-xl border border-[#E6D5C3] aspect-square shadow-2xs">
              {fcMatrixValues.map((row, rIdx) =>
                row.map((val, cIdx) => (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    title={`ROI ${rIdx+1} - ROI ${cIdx+1}: ${val}`}
                    className={`w-full h-full rounded-[2px] transition-transform hover:scale-110 cursor-pointer ${getCellColor(val)}`}
                  />
                ))
              )}
            </div>

            {/* Vertical Colorbar */}
            <div className="flex flex-col items-center justify-between text-[8px] font-mono font-bold text-[#806A5B] h-full py-1">
              <span>1.0</span>
              <div className="w-2 flex-1 my-1 rounded-full bg-gradient-to-t from-[#F2E7D8] via-[#B8795D] to-[#6F3E2A] border border-[#E6D5C3]" />
              <span>0.7</span>
              <span className="py-0.5">0.4</span>
              <span>0.1</span>
            </div>
          </div>

          {/* Footnote legend */}
          <div className="text-[8px] text-[#806A5B] leading-tight space-y-0.5 pt-1 border-t border-[#E6D5C3] font-mono">
            <div className="flex justify-between">
              <span>F: Frontal</span>
              <span>T: Temporal</span>
              <span>P: Parietal</span>
            </div>
            <div className="flex justify-between">
              <span>A: Amygdala</span>
              <span>H: Hippocampus</span>
              <span>I: Insula</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
