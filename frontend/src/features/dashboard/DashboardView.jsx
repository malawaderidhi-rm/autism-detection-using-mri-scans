import { useNavigate } from 'react-router-dom';
import SeverityCard from '../../components/SeverityCard';
import MRIViewer from '../../components/MRIViewer';
import BrainAnalysisCard from '../../components/BrainAnalysisCard';
import ConnectivityGraph from '../../components/ConnectivityGraph';
import ModelPipeline from '../../components/ModelPipeline';
import PerformanceMetrics from '../../components/PerformanceMetrics';
import { useSubject } from '../../hooks/useSubject';
import { useCohortData } from '../../hooks/useCohortData';
import { Brain, Network, GitMerge, Lightbulb, ArrowRight, ShieldCheck } from 'lucide-react';

export default function DashboardView() {
  const { activePid, subjectData } = useSubject();
  const { metrics, gradCamSummary } = useCohortData();
  const navigate = useNavigate();

  return (
    <div className="space-y-5 font-sans select-none pb-6">
      
      {/* 1. TOP ROW: HERO BANNER (LEFT) & PREDICTED SEVERITY CARD (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left: Hero Card with Multimodal Summary */}
        <div className="lg:col-span-8 hero-banner p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden min-h-[240px]">
          {/* Decorative Translucent Brain Illustration (Explicitly marked as decorative art) */}
          <div className="absolute right-0 top-0 bottom-0 w-[45%] flex items-center justify-end pointer-events-none opacity-90 pr-2">
            <img
              src="/brain_3d_render.jpg"
              alt="Decorative 3D Brain Illustration"
              className="max-h-full max-w-full object-contain filter drop-shadow-xl contrast-105 hover:scale-105 transition-transform duration-300"
            />
          </div>

          {/* Title & Multimodal Subtitle */}
          <div className="relative z-10 space-y-1.5 max-w-[62%]">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-wider uppercase bg-[#FAF3E8] text-[#6F3E2A] px-2.5 py-0.5 rounded-full border border-[#E6D5C3]">
                Dual-Stream Deep Learning
              </span>
            </div>
            <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#43261B] tracking-tight leading-tight">
              ASD SYMPTOM SEVERITY ANALYSIS
            </h1>
            <p className="text-xs sm:text-sm text-[#806A5B] font-medium font-sans leading-relaxed">
              Multimodal 3-tier severity classification combining 3D structural T1 MRI anatomy and resting-state functional MRI graph networks.
            </p>
          </div>

          {/* 3 Embedded Feature Cards */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 max-w-[72%]">
            {/* Structural MRI */}
            <div className="bg-[#FFF9F0]/90 hover:bg-[#FFF9F0] p-3 rounded-2xl border border-[#E6D5C3] space-y-1.5 shadow-2xs transition-all">
              <div className="w-6 h-6 rounded-lg bg-[#FAF3E8] flex items-center justify-center text-[#6F3E2A] border border-[#E6D5C3]">
                <Brain className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-serif font-bold text-[#43261B]">Structural MRI</div>
                <div className="text-[10px] text-[#806A5B] leading-tight mt-0.5">
                  512-D spatial embeddings from high-resolution T1 via 3D ResNet-18.
                </div>
              </div>
            </div>

            {/* Functional MRI */}
            <div className="bg-[#FFF9F0]/90 hover:bg-[#FFF9F0] p-3 rounded-2xl border border-[#E6D5C3] space-y-1.5 shadow-2xs transition-all">
              <div className="w-6 h-6 rounded-lg bg-[#FAF3E8] flex items-center justify-center text-[#B8795D] border border-[#E6D5C3]">
                <Network className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-serif font-bold text-[#43261B]">Functional MRI</div>
                <div className="text-[10px] text-[#806A5B] leading-tight mt-0.5">
                  512-D connectivity embeddings over 62 ROIs via Graph Attention Network.
                </div>
              </div>
            </div>

            {/* Multimodal AI */}
            <div className="bg-[#FFF9F0]/90 hover:bg-[#FFF9F0] p-3 rounded-2xl border border-[#E6D5C3] space-y-1.5 shadow-2xs transition-all">
              <div className="w-6 h-6 rounded-lg bg-[#FAF3E8] flex items-center justify-center text-[#6F3E2A] border border-[#E6D5C3]">
                <GitMerge className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-serif font-bold text-[#43261B]">Multimodal AI</div>
                <div className="text-[10px] text-[#806A5B] leading-tight mt-0.5">
                  Dynamic Softmax Modality Attention Gating for joint classification.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Predicted Severity Level Panel */}
        <div className="lg:col-span-4 flex flex-col">
          <SeverityCard subjectData={subjectData} />
        </div>
      </div>

      {/* 2. MIDDLE ROW: AUTHENTIC MRI VIEWER (LEFT), BRAIN ANALYSIS (CENTER), BRAIN CONNECTIVITY GRAPH (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Column 1: MRI Viewer with Real Contrast Slices */}
        <div className="lg:col-span-4 flex flex-col">
          <MRIViewer subjectId={activePid} />
        </div>

        {/* Column 2: Brain Analysis (Structural Grad-CAM + FC Matrix) */}
        <div className="lg:col-span-4 flex flex-col">
          <BrainAnalysisCard gradCamData={gradCamSummary} subjectId={activePid} />
        </div>

        {/* Column 3: Brain Connectivity Graph (Real GAT Connections) */}
        <div className="lg:col-span-4 flex flex-col">
          <ConnectivityGraph subjectId={activePid} />
        </div>
      </div>

      {/* 3. BOTTOM ROW: MODEL PIPELINE & BENCHMARK SUMMARY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Model Pipeline Flowchart */}
        <div className="lg:col-span-6 flex flex-col">
          <ModelPipeline />
        </div>

        {/* Model Output Summary Gauges */}
        <div className="lg:col-span-6 flex flex-col">
          <PerformanceMetrics metrics={metrics} />
        </div>
      </div>

      {/* 4. FOOTER TICKER: KEY INSIGHTS */}
      <div className="warm-card py-3 px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#543729]">
        <div className="flex items-center space-x-2 shrink-0">
          <div className="w-6 h-6 rounded-lg bg-[#FAF3E8] flex items-center justify-center text-[#6F3E2A] border border-[#E6D5C3]">
            <Lightbulb className="w-3.5 h-3.5" />
          </div>
          <span className="font-serif font-bold text-sm text-[#43261B]">Key Insights</span>
          <span className="text-[#D8C7B5]">|</span>
        </div>

        {/* 3 Research Takeaways */}
        <div className="flex-1 flex flex-wrap items-center gap-2">
          <div className="bg-[#FAF3E8] px-3 py-1.5 rounded-full border border-[#EFE4D6] text-[11px] text-[#543729] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6F3E2A]" />
            <span>Dual-modality attention gating dynamically balances structural anatomy and functional circuits.</span>
          </div>

          <div className="bg-[#FAF3E8] px-3 py-1.5 rounded-full border border-[#EFE4D6] text-[11px] text-[#543729] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B8795D]" />
            <span>Temporal and prefrontal regions demonstrate highest Grad-CAM structural activation weights.</span>
          </div>

          <div className="bg-[#FAF3E8] px-3 py-1.5 rounded-full border border-[#EFE4D6] text-[11px] text-[#543729] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6B9080]" />
            <span>GAT attention captures high-salience connections between Frontal Pole and Insular Cortex.</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => navigate('/performance')}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF3E8] hover:bg-[#6F3E2A] text-[#6F3E2A] hover:text-white border border-[#E6D5C3] hover:border-[#6F3E2A] text-[11px] font-bold transition-all shrink-0 cursor-pointer shadow-2xs"
        >
          <span>View Detailed Benchmarks</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

    </div>
  );
}
