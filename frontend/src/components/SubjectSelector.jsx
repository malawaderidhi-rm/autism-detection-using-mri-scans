import { useSubject } from '../hooks/useSubject';
import Select from './Select';

export default function SubjectSelector() {
  const { 
    activePid, 
    setActivePid, 
    cohortScope, 
    setCohortScope, 
    activePidList,
    subjectData 
  } = useSubject();

  return (
    <div className="space-y-3 font-sans">
      <div>
        <label className="block text-xs font-semibold text-[#8A5A43] uppercase tracking-wider mb-1">
          Participant Scope
        </label>
        <Select
          value={cohortScope}
          onChange={(e) => setCohortScope(e.target.value)}
          options={[
            { value: 'Held-Out Test Set (N=30)', label: 'Held-Out Test Set (N=30)' },
            { value: 'Full Multimodal Cohort (N=157)', label: 'Full Multimodal Cohort (N=157)' }
          ]}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#43261B] mb-1">
          Active Subject ID
        </label>
        <Select
          value={activePid}
          onChange={(e) => setActivePid(e.target.value)}
          options={activePidList.map(pid => ({ value: pid, label: `Subject ${pid}` }))}
        />
      </div>

      {subjectData && (
        <div className="pt-2 border-t border-[#E6D5C3] space-y-1 text-xs text-[#806A5B]">
          <div className="flex justify-between">
            <span>Split:</span>
            <span className="text-[#43261B] font-semibold">{subjectData.split || 'Unknown'}</span>
          </div>
          <div className="flex justify-between">
            <span>True Severity:</span>
            <span className="text-[#6F3E2A] font-bold">{subjectData.true_class || 'N/A'}</span>
          </div>
        </div>
      )}
    </div>
  );
}
