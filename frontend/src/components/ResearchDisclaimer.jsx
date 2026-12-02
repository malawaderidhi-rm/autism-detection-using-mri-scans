import { AlertTriangle } from 'lucide-react';

export default function ResearchDisclaimer() {
  return (
    <div className="bg-[#FCF5E8] border-l-4 border-[#8C5E2B] p-4 rounded-r-2xl text-[#6F3E2A] text-xs flex items-start space-x-3 mb-6 shadow-2xs font-sans">
      <AlertTriangle className="w-5 h-5 text-[#8C5E2B] shrink-0 mt-0.5" />
      <div>
        <p className="font-bold text-[#43261B] text-xs uppercase tracking-wider mb-0.5">RESEARCH DISCLAIMER</p>
        <p className="leading-relaxed font-sans text-[#6F3E2A]">
          This application is an academic research prototype for multi-level autism severity modeling using MRI embeddings. 
          It is <strong>NOT</strong> intended for clinical diagnosis, patient screening, or medical decision-making.
        </p>
      </div>
    </div>
  );
}
