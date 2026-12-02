import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Image as ImageIcon, 
  Brain, 
  Network, 
  Target, 
  Lightbulb, 
  BarChart3, 
  FlaskConical, 
  Info,
  ChevronDown,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { useSubject } from '../hooks/useSubject';
import Select from './Select';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/visual-neuro', label: 'MRI Viewer', icon: ImageIcon },
  { path: '/comparison', label: 'Brain Analysis', icon: Brain },
  { path: '/connectivity', label: 'Connectivity', icon: Network },
  { path: '/predictions', label: 'Prediction', icon: Target },
  { path: '/explainability', label: 'Explainability', icon: Lightbulb },
  { path: '/performance', label: 'Performance', icon: BarChart3 },
  { path: '/dataset', label: 'Experiments', icon: FlaskConical },
  { path: '/research', label: 'About Project', icon: Info },
];

export default function Sidebar({ onCloseMobile }) {
  const { 
    activePid, 
    setActivePid, 
    cohortScope, 
    setCohortScope, 
    activePidList,
    subjectData 
  } = useSubject();

  const [isSelectorOpen, setIsSelectorOpen] = useState(true);

  const handleNavClick = () => {
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside className="w-72 bg-[#FFF9F0] border-r border-[#E6D5C3] flex flex-col h-full sticky top-0 overflow-y-auto shadow-2xs z-30 font-sans select-none">
      
      {/* Brand Header */}
      <div className="p-5 border-b border-[#E6D5C3] flex items-center space-x-3.5 bg-[#FAF3E8]/80">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#6F3E2A] to-[#43261B] flex items-center justify-center text-white shadow-xs shrink-0">
          <Brain className="w-5 h-5 stroke-[2.2]" />
        </div>
        <div>
          <h1 className="font-serif font-extrabold text-[#43261B] text-base leading-tight tracking-tight">
            ASD MRI ANALYSIS
          </h1>
          <p className="text-[11px] text-[#806A5B] font-medium tracking-tight mt-0.5">
            AI-Powered Severity Assessment
          </p>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 p-3.5 space-y-4 overflow-y-auto">
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={handleNavClick}
                className={({ isActive }) =>
                  `flex items-center px-4 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? 'nav-pill-active font-bold'
                      : 'nav-pill-inactive'
                  }`
                }
              >
                <Icon className="w-4 h-4 mr-3 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Dynamic Participant Selector Controls */}
        <div className="pt-2 border-t border-[#E6D5C3]">
          <button
            onClick={() => setIsSelectorOpen(!isSelectorOpen)}
            className="w-full flex items-center justify-between px-2 py-1.5 text-[11px] font-bold tracking-wider text-[#806A5B] uppercase hover:text-[#43261B] transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#6F3E2A]" />
              <span>Participant Selector</span>
            </span>
            {isSelectorOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {isSelectorOpen && (
            <div className="space-y-2.5 pt-2 px-1">
              {/* Cohort Scope Toggle */}
              <div className="bg-[#F2E7D8] p-1 rounded-xl flex border border-[#E6D5C3] text-[10px] font-semibold text-[#543729]">
                <button
                  type="button"
                  onClick={() => setCohortScope('Held-Out Test Set (N=30)')}
                  className={`flex-1 py-1 px-1.5 rounded-lg text-center transition-all cursor-pointer truncate ${
                    cohortScope.includes('30')
                      ? 'bg-white text-[#43261B] shadow-2xs font-bold'
                      : 'hover:text-[#43261B]'
                  }`}
                >
                  Test Set (30)
                </button>
                <button
                  type="button"
                  onClick={() => setCohortScope('Full Multimodal Cohort (N=157)')}
                  className={`flex-1 py-1 px-1.5 rounded-lg text-center transition-all cursor-pointer truncate ${
                    cohortScope.includes('157')
                      ? 'bg-white text-[#43261B] shadow-2xs font-bold'
                      : 'hover:text-[#43261B]'
                  }`}
                >
                  Full Cohort (157)
                </button>
              </div>

              {/* Subject ID Dropdown */}
              <div>
                <Select
                  value={activePid}
                  onChange={(e) => setActivePid(e.target.value)}
                  options={activePidList.map((pid) => ({
                    value: pid,
                    label: `Subject ${pid} ${pid === '28855' ? '(Representative)' : ''}`
                  }))}
                  className="text-xs bg-white border-[#E6D5C3] rounded-xl font-medium"
                />
              </div>

              {/* Active Subject Status Details */}
              <div className="p-2.5 bg-white rounded-xl border border-[#E6D5C3] text-[11px] space-y-1">
                <div className="flex justify-between items-center text-[#806A5B]">
                  <span>Active ID:</span>
                  <span className="font-mono font-bold text-[#43261B]">{activePid}</span>
                </div>
                <div className="flex justify-between items-center text-[#806A5B]">
                  <span>Ground Truth:</span>
                  <span className="font-semibold text-[#6F3E2A]">{subjectData?.true_class || 'Moderate'}</span>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Research Disclaimer Notice Pill */}
      <div className="p-3.5 border-t border-[#E6D5C3] bg-[#FAF3E8]/60">
        <div className="p-2.5 bg-white rounded-2xl border border-[#E6D5C3] flex items-center space-x-2 text-[10px] text-[#806A5B] leading-tight shadow-2xs">
          <Info className="w-4 h-4 text-[#6F3E2A] shrink-0" />
          <span>Academic research prototype — not intended for clinical diagnosis.</span>
        </div>
      </div>

    </aside>
  );
}
