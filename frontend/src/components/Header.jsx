import { useState } from 'react';
import { useSubject } from '../hooks/useSubject';
import { useCohortData } from '../hooks/useCohortData';
import { dataService } from '../services/dataService';
import { Brain, UserCheck, ShieldCheck, Download, Moon, Sun, CheckCircle } from 'lucide-react';

export default function Header() {
  const { activePid, subjectData } = useSubject();
  const { metrics } = useCohortData();
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const handleDownloadReport = async () => {
    try {
      setIsDownloading(true);
      const reportText = await dataService.generateSubjectReport(activePid, subjectData, metrics);

      const blob = new Blob([reportText], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ASD_MRI_Report_Subject_${activePid}.md`;
      link.click();
      URL.revokeObjectURL(url);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('Download report error:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 select-none font-sans">
      {/* Title & Research Identity */}
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6F3E2A] to-[#43261B] flex items-center justify-center text-white shadow-xs shrink-0">
          <Brain className="w-5 h-5 stroke-[2.2]" />
        </div>
        <div>
          <h1 className="font-serif font-extrabold text-[#43261B] text-lg leading-tight tracking-tight">
            ASD MRI ANALYSIS
          </h1>
          <p className="text-[11px] text-[#806A5B] font-medium tracking-tight">
            AI-Powered Autism Severity Assessment Platform
          </p>
        </div>
      </div>

      {/* Action Controls & Participant Chip */}
      <div className="flex items-center space-x-2.5 text-xs">
        {/* Subject ID Chip */}
        <div className="flex items-center space-x-2 bg-[#FFF9F0] border border-[#E6D5C3] px-3.5 py-2 rounded-2xl text-xs font-semibold text-[#543729] shadow-2xs">
          <UserCheck className="w-3.5 h-3.5 text-[#6F3E2A]" />
          <span>Subject ID: <strong className="font-mono text-[#43261B] font-bold">{activePid || '28855'}</strong></span>
        </div>

        {/* Cohort Split Badge */}
        {subjectData?.split && (
          <div className="hidden md:flex items-center space-x-1.5 bg-[#FAF3E8] border border-[#E6D5C3] px-3 py-2 rounded-2xl text-[11px] font-semibold text-[#6F3E2A]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B8795D]" />
            <span>{subjectData.split}</span>
          </div>
        )}

        {/* Download Report Button */}
        <button
          onClick={handleDownloadReport}
          disabled={isDownloading}
          title="Download Subject Evaluation Report"
          className="flex items-center space-x-2 bg-[#FFF9F0] hover:bg-[#FAF3E8] text-[#543729] hover:text-[#43261B] border border-[#E6D5C3] px-4 py-2 rounded-2xl text-xs font-semibold transition-all duration-150 shadow-2xs cursor-pointer active:scale-98"
        >
          {downloadSuccess ? (
            <>
              <CheckCircle className="w-3.5 h-3.5 text-emerald-700" />
              <span className="text-emerald-800 font-bold">Report Saved!</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5 text-[#6F3E2A]" />
              <span>Download Report</span>
            </>
          )}
        </button>

        {/* Visual Mode Toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 bg-[#FFF9F0] hover:bg-[#FAF3E8] border border-[#E6D5C3] text-[#6F584B] rounded-2xl shadow-2xs transition-colors cursor-pointer"
          title="Toggle Visual Mode"
          aria-label="Toggle Visual Mode"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-[#B8795D]" /> : <Moon className="w-4 h-4 text-[#806A5B]" />}
        </button>
      </div>
    </header>
  );
}
