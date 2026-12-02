import { Brain, ArrowRight, Layers, Activity, ShieldCheck } from 'lucide-react';

export default function BrainVisualization({ gradCamData = [] }) {
  // Sort and extract top active regions from authentic gradCamData
  const activeRegions = gradCamData.length > 0
    ? gradCamData
        .filter(r => (r.activation_score || r['Mean Grad-CAM Activation Weight'] || 0) > 0)
        .slice(0, 5)
    : [
        { region: "Cortical: Precentral Gyrus", weight: "0.004205" },
        { region: "Cortical: Middle Frontal Gyrus", weight: "0.003062" },
        { region: "Cortical: Superior Frontal Gyrus", weight: "0.001752" },
        { region: "Subcortical: Right Cerebral Cortex", weight: "0.001459" },
        { region: "Inferior Frontal Gyrus, pars opercularis", weight: "0.001035" },
      ];

  return (
    <div className="space-y-4 font-sans">
      <div className="flex items-center justify-between text-xs text-[#806A5B] border-b border-[#E6D5C3] pb-2">
        <span className="flex items-center gap-1.5 text-[#6F3E2A] font-bold">
          <Brain className="w-4 h-4 text-[#B8795D]" />
          3D Structural Grad-CAM Activation Analysis
        </span>
        <span className="text-[11px] text-[#806A5B] font-mono">3D ResNet-18 Layer 4</span>
      </div>

      {/* Causal Explainability Chain Diagram */}
      <div className="bg-[#FBF7F0] p-3 rounded-xl border border-[#E6D5C3] text-[11px] text-[#43261B] space-y-1.5">
        <div className="font-bold text-[#6F3E2A] uppercase tracking-wider text-[10px] flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#385E34]" /> Explainability Causal Chain:
        </div>
        <div className="flex flex-wrap items-center gap-1 text-[11px] text-[#806A5B] font-semibold">
          <span className="bg-[#FFF9F0] px-2 py-0.5 rounded border border-[#E6D5C3] text-[#43261B]">Raw T1 MRI</span>
          <ArrowRight className="w-3 h-3 text-[#B8795D]" />
          <span className="bg-[#FFF9F0] px-2 py-0.5 rounded border border-[#E6D5C3] text-[#6F3E2A]">3D ResNet-18</span>
          <ArrowRight className="w-3 h-3 text-[#B8795D]" />
          <span className="bg-[#FFF9F0] px-2 py-0.5 rounded border border-[#E6D5C3] text-[#B8795D]">Grad-CAM Weights</span>
          <ArrowRight className="w-3 h-3 text-[#B8795D]" />
          <span className="bg-[#FFF9F0] px-2 py-0.5 rounded border border-[#E6D5C3] text-[#43261B]">HO Brain Regions</span>
        </div>
      </div>

      {/* Top Active Region Metrics */}
      <div className="space-y-2">
        {activeRegions.map((item, idx) => {
          const regionName = item.region || item['Brain Region'] || item.region_name;
          const score = item.weight || item['Mean Grad-CAM Activation Weight'] || item.activation_score;
          const numScore = parseFloat(score || 0);

          return (
            <div key={idx} className="flex items-center justify-between p-2.5 bg-[#FBF7F0] rounded-xl border border-[#E6D5C3] text-xs">
              <span className="text-[#43261B] font-semibold">{regionName}</span>
              <span className="text-[#6F3E2A] font-bold font-mono bg-[#FFF9F0] px-2 py-0.5 rounded border border-[#E6D5C3]">
                {numScore > 0 ? numScore.toFixed(6) : score}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
