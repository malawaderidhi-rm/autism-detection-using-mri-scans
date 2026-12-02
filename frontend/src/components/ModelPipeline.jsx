import { Brain, Box, Network, GitMerge, BarChart2, ArrowRight } from 'lucide-react';

export default function ModelPipeline() {
  const steps = [
    { title: "Preprocessing", sub: "(Noise Removal)", icon: Brain },
    { title: "3D ResNet-18", sub: "(Feature Extraction)", icon: Box },
    { title: "Graph Attention", sub: "(GAT)", icon: Network },
    { title: "Feature Fusion", sub: "(Multimodal)", icon: GitMerge },
    { title: "Classification", sub: "(Severity Level)", icon: BarChart2 },
  ];

  return (
    <div className="warm-card space-y-3 font-sans h-full flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center space-x-2 border-b border-[#E6D5C3] pb-2.5">
        <GitMerge className="w-4 h-4 text-[#6F3E2A]" />
        <span className="text-[11px] font-bold text-[#806A5B] tracking-wider uppercase">
          MODEL PIPELINE
        </span>
      </div>

      {/* 5 Connected Step Cards */}
      <div className="flex items-center justify-between gap-1.5 py-1">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isLast = idx === steps.length - 1;

          return (
            <div key={idx} className="flex items-center flex-1">
              <div className="flex-1 bg-[#FAF3E8] hover:bg-[#F5EAE0] p-2.5 rounded-2xl border border-[#EFE4D6] text-center flex flex-col items-center justify-center space-y-1 transition-all shadow-2xs group min-h-[92px]">
                <div className="w-7 h-7 rounded-xl bg-white flex items-center justify-center text-[#6F3E2A] border border-[#E6D5C3] shadow-xs group-hover:scale-110 transition-transform">
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="text-[11px] font-bold text-[#43261B] leading-tight">
                  {step.title}
                </div>
                <div className="text-[9px] text-[#806A5B] font-medium leading-none">
                  {step.sub}
                </div>
              </div>

              {!isLast && (
                <div className="px-1 text-[#B8795D] shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
