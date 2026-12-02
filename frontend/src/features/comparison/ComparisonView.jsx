import { useState, useEffect } from 'react';
import Select from '../../components/Select';
import MRIViewer from '../../components/MRIViewer';
import ConnectivityGraph from '../../components/ConnectivityGraph';
import { useSubject } from '../../hooks/useSubject';
import { dataService } from '../../services/dataService';
import { formatSeverityBadge } from '../../utils/formatters';
import { Users, Brain, Network, ShieldCheck, Award } from 'lucide-react';

export default function ComparisonView() {
  const { allPids } = useSubject();
  const [sub1, setSub1] = useState('');
  const [sub2, setSub2] = useState('');
  const [sub3, setSub3] = useState('');
  const [subDataMap, setSubDataMap] = useState({});

  // Initialize initial 3 distinct participants dynamically from loaded allPids
  useEffect(() => {
    if (allPids.length > 0) {
      if (!sub1) setSub1(allPids[0]);
      if (!sub2) setSub2(allPids[1] || allPids[0]);
      if (!sub3) setSub3(allPids[2] || allPids[0]);
    }
  }, [allPids]);

  const subjects = [sub1, sub2, sub3];

  // Fetch dynamic metadata for each selected comparison subject
  useEffect(() => {
    let mounted = true;
    async function loadAllComparisonData() {
      const activeSubs = subjects.filter(Boolean);
      for (const pid of activeSubs) {
        if (!subDataMap[pid]) {
          try {
            const data = await dataService.getSubjectData(pid);
            if (mounted) {
              setSubDataMap((prev) => ({ ...prev, [pid]: data }));
            }
          } catch (err) {
            console.warn(`Could not load comparison data for Subject ${pid}:`, err);
          }
        }
      }
    }
    loadAllComparisonData();
    return () => { mounted = false; };
  }, [sub1, sub2, sub3]);

  return (
    <div className="space-y-6 font-sans">
      {/* Selector Header Panel */}
      <div className="warm-card">
        <h3 className="font-serif font-bold text-[#43261B] text-sm tracking-tight border-b border-[#E6D5C3] pb-3 mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-[#6F3E2A]" />
          Select 3 Participants to Compare Side-by-Side
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#806A5B] mb-1">Comparison Subject 1:</label>
            <Select
              value={sub1}
              onChange={(e) => setSub1(e.target.value)}
              options={allPids.map(pid => ({ value: pid, label: `Subject ${pid}` }))}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#806A5B] mb-1">Comparison Subject 2:</label>
            <Select
              value={sub2}
              onChange={(e) => setSub2(e.target.value)}
              options={allPids.map(pid => ({ value: pid, label: `Subject ${pid}` }))}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#806A5B] mb-1">Comparison Subject 3:</label>
            <Select
              value={sub3}
              onChange={(e) => setSub3(e.target.value)}
              options={allPids.map(pid => ({ value: pid, label: `Subject ${pid}` }))}
            />
          </div>
        </div>
      </div>

      {/* 3 Side-by-Side Subject Comparison Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {subjects.map((pid, idx) => {
          const info = subDataMap[pid] || {};
          const predBadge = formatSeverityBadge(info.predicted_class || 'N/A');
          const structAttn = info.structural_attention ?? 0.4892;
          const funcAttn = info.functional_attention ?? 0.5108;
          const hasAttn = info.has_subject_attention ?? false;

          return (
            <div key={idx} className="warm-card space-y-4">
              <div className="border-b border-[#E6D5C3] pb-2 flex justify-between items-center">
                <h4 className="font-serif font-bold text-[#43261B] text-base">Subject: {pid || 'N/A'}</h4>
                <span className="text-[11px] font-bold bg-[#F2E7D8] text-[#6F3E2A] px-2.5 py-0.5 rounded-lg border border-[#E6D5C3]">
                  Column {idx + 1}
                </span>
              </div>

              {/* Subject Metadata Readout */}
              <div className="space-y-2 text-xs text-[#43261B] bg-[#FBF7F0] p-3 rounded-xl border border-[#E6D5C3]">
                <div className="flex justify-between items-center">
                  <span className="text-[#806A5B] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#385E34]" /> Cohort Split:
                  </span>
                  <span className="font-semibold text-[#43261B]">{info.split || 'Unknown'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#806A5B] flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-[#8C5E2B]" /> True Severity:
                  </span>
                  <span className="font-bold text-[#6F3E2A]">{info.true_class || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-[#E6D5C3]">
                  <span className="text-[#806A5B]">Predicted Severity:</span>
                  <span className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${predBadge.color}`}>
                    {predBadge.label}
                  </span>
                </div>
              </div>

              {/* Modality Weights Breakdown */}
              <div className="space-y-1.5 text-xs text-[#43261B] bg-[#FBF7F0] p-3 rounded-xl border border-[#E6D5C3]">
                <div className="font-semibold text-[#6F3E2A] text-[11px] uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Brain className="w-3.5 h-3.5" /> Modality Attention Split
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>Structural: <strong>{(structAttn * 100).toFixed(1)}%</strong></span>
                  <span>Functional: <strong>{(funcAttn * 100).toFixed(1)}%</strong></span>
                </div>
                <div className="h-2 w-full bg-[#E6D5C3] rounded-full overflow-hidden flex">
                  <div className="h-full bg-[#6F3E2A]" style={{ width: `${structAttn * 100}%` }} />
                  <div className="h-full bg-[#B8795D]" style={{ width: `${funcAttn * 100}%` }} />
                </div>
                <p className="text-[10px] text-[#806A5B] italic text-center pt-0.5">
                  {hasAttn ? 'Subject Gating Weight' : 'Cohort Mean Weight'}
                </p>
              </div>

              {/* Authentic MRI Slice Viewport */}
              <div className="pt-2 border-t border-[#E6D5C3]">
                <div className="text-xs font-serif font-bold text-[#43261B] mb-2">Authentic MRI Slice</div>
                {pid ? <MRIViewer subjectId={pid} /> : <div className="text-xs text-[#806A5B]">Select Subject</div>}
              </div>

              {/* Functional Brain Network Graph */}
              <div className="pt-2 border-t border-[#E6D5C3]">
                <div className="text-xs font-serif font-bold text-[#43261B] mb-2">Functional Brain Network Graph</div>
                {pid ? <ConnectivityGraph subjectId={pid} /> : <div className="text-xs text-[#806A5B]">Select Subject</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
