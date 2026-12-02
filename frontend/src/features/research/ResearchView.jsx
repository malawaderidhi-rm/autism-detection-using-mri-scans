import ResearchDisclaimer from '../../components/ResearchDisclaimer';
import { Shield, FileText, Lock, AlertTriangle, AlertCircle } from 'lucide-react';

export default function ResearchView() {
  const researchLimitations = [
    { title: "1. Small Sample Size", text: "The primary rs-fMRI and T1 structural modeling cohort contains 157 matched subjects (102 train, 25 val, 30 test)." },
    { title: "2. Limited Test Set Support", text: "Final evaluation is based on 30 held-out test subjects (Low: 5, Moderate: 13, High: 12)." },
    { title: "3. Class Imbalance", text: "Low severity class has lower representation (19 train, 5 test), contributing to lower F1-score (0.1538)." },
    { title: "4. Site Heterogeneity", text: "Data spans 9 ABIDE-II scanner sites with varying acquisition protocols." },
    { title: "5. Attention Interpretability", text: "Attention weights reflect learned neural network feature-gating signals, NOT verified causal biological mechanisms." },
    { title: "6. External Validation Required", text: "Independent validation on outside datasets (e.g. ABIDE-I or new cohorts) is required before assessing generalizability." }
  ];

  return (
    <div className="space-y-6 font-sans">
      <ResearchDisclaimer />

      {/* Main Disclaimers Container */}
      <div className="warm-card space-y-6">
        <div className="border-b border-[#E6D5C3] pb-3">
          <h3 className="font-serif font-bold text-[#43261B] text-base tracking-tight flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#6F3E2A]" />
            Scientific Disclaimers & Ethical Framing
          </h3>
        </div>

        <div className="space-y-4 text-xs text-[#43261B] leading-relaxed">
          {/* Section 1: Research Prototype Notice */}
          <div className="p-4 bg-[#FBF7F0] rounded-2xl border border-[#E6D5C3] space-y-2">
            <h4 className="font-serif font-bold text-[#43261B] text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#8C5E2B]" />
              1. Research Prototype Notice
            </h4>
            <p className="text-[#6F3E2A] leading-relaxed">
              This application is strictly an academic research prototype developed for multi-level autism severity modeling. 
              It is <strong>not</strong> a clinical diagnostic tool and must not be used for patient screening, medical diagnosis, or treatment planning.
            </p>
          </div>

          {/* Section 2: Explainability & Causation */}
          <div className="p-4 bg-[#FBF7F0] rounded-2xl border border-[#E6D5C3] space-y-2">
            <h4 className="font-serif font-bold text-[#43261B] text-sm flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#6F3E2A]" />
              2. Explainability & Causation
            </h4>
            <p className="text-[#6F3E2A] leading-relaxed">
              All visualizations (Grad-CAM maps, GAT graph attention coefficients, and modality attention weights) describe internal artificial neural network behavior. 
              <strong>These visualizations do not establish biological causation, medical pathology, or clinical biomarkers.</strong>
            </p>
          </div>

          {/* Section 3: Severity Terminology */}
          <div className="p-4 bg-[#FBF7F0] rounded-2xl border border-[#E6D5C3] space-y-2">
            <h4 className="font-serif font-bold text-[#43261B] text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#9E3B30]" />
              3. Severity Terminology
            </h4>
            <p className="text-[#6F3E2A] leading-relaxed">
              The labels <strong>Low</strong>, <strong>Moderate</strong>, and <strong>High</strong> used throughout this application represent 
              <strong>Research-Defined Severity Classes</strong> derived from ADOS-2 calibrated severity scores within the ABIDE II dataset. 
              They are <strong>not</strong> equivalent to clinical DSM-5 severity levels or medical diagnoses.
            </p>
          </div>
        </div>
      </div>

      {/* Key Research & Dataset Limitations Documented in Repo */}
      <div className="warm-card space-y-4">
        <div className="border-b border-[#E6D5C3] pb-3">
          <h3 className="font-serif font-bold text-[#43261B] text-base tracking-tight flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-[#8C5E2B]" />
            Key Research & Model Limitations (<code className="text-[#6F3E2A] font-sans">research_limitations.md</code>)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {researchLimitations.map((item, idx) => (
            <div key={idx} className="p-3.5 bg-[#FBF7F0] rounded-xl border border-[#E6D5C3] space-y-1">
              <h4 className="font-serif font-bold text-[#43261B] text-xs">{item.title}</h4>
              <p className="text-xs text-[#806A5B] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
