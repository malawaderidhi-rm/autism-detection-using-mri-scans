import { createContext, useContext, useState, useEffect } from 'react';
import { dataService } from '../services/dataService';

/**
 * MAPPING OF STREAMLIT SESSION STATE TO REACT CONTEXT STATE:
 * 
 * 1. st.session_state["selected_subject_id"] -> activePid
 * 2. cohort_scope                            -> cohortScope ("Held-Out Test Set (N=30)" | "Full Multimodal Cohort (N=157)")
 * 3. TEST_30_PIDS                            -> testPids
 * 4. ALL_157_PIDS                            -> allPids
 * 5. active_data (get_subject_data)          -> subjectData
 * 6. nav_option                              -> React Router location / active page
 * 7. plane, slice_z, slice_y, slice_x        -> mriState { plane, sliceIdx }
 * 8. group_sel, p_val, opacity, atlas_sel    -> visualNeuroState { group, pValue, opacity, atlas }
 * 9. comp_pid_1, comp_pid_2, comp_pid_3      -> comparisonState { sub1, sub2, sub3 }
 */

const SubjectContext = createContext(null);

export function SubjectProvider({ children }) {
  const [testPids, setTestPids] = useState([]);
  const [allPids, setAllPids] = useState([]);
  const [cohortScope, setCohortScope] = useState('Held-Out Test Set (N=30)');
  const [activePid, setActivePid] = useState('');
  const [subjectData, setSubjectData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Central MRI slice viewport state
  const [mriState, setMriState] = useState({
    plane: 'Axial',
    sliceIdx: 64,
    zoom: 1
  });

  // Central VisualNeuro controls state
  const [visualNeuroState, setVisualNeuroState] = useState({
    group: 'All Subjects (N=157)',
    pValue: 0.05,
    opacity: 0.75,
    atlas: 'Harvard-Oxford 62 ROIs (Project Atlas)'
  });

  // Central Comparison subjects state
  const [comparisonState, setComparisonState] = useState({
    sub1: '',
    sub2: '',
    sub3: ''
  });

  // Load participant lists on mount
  useEffect(() => {
    let mounted = true;
    async function loadParticipants() {
      try {
        setLoading(true);
        const data = await dataService.getParticipants();
        if (mounted) {
          const testList = data?.test_pids || [];
          const allList = data?.all_pids || [];
          setTestPids(testList);
          setAllPids(allList);
          
          const initialPid = testList[0] || allList[0] || '28855';
          setActivePid(initialPid);

          setComparisonState({
            sub1: allList[0] || '28855',
            sub2: allList[1] || allList[0] || '28859',
            sub3: allList[2] || allList[0] || '28866'
          });
        }
      } catch (err) {
        if (mounted) {
          setError(err.message);
          setActivePid('28855');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadParticipants();
    return () => { mounted = false; };
  }, []);

  // Fetch data whenever active Subject ID changes
  useEffect(() => {
    if (!activePid) return;
    let mounted = true;
    async function loadSubjectDetails() {
      try {
        const data = await dataService.getSubjectData(activePid);
        if (mounted) {
          setSubjectData(data);
        }
      } catch (err) {
        if (mounted) {
          console.warn(`Could not load subject details for ${activePid}:`, err);
        }
      }
    }
    loadSubjectDetails();
    return () => { mounted = false; };
  }, [activePid]);

  const activePidList = cohortScope.includes('30') ? testPids : allPids;

  return (
    <SubjectContext.Provider value={{
      activePid,
      setActivePid,
      cohortScope,
      setCohortScope,
      testPids,
      allPids,
      activePidList,
      subjectData,
      mriState,
      setMriState,
      visualNeuroState,
      setVisualNeuroState,
      comparisonState,
      setComparisonState,
      loading,
      error
    }}>
      {children}
    </SubjectContext.Provider>
  );
}

export function useSubject() {
  const context = useContext(SubjectContext);
  if (!context) {
    throw new Error('useSubject must be used within a SubjectProvider');
  }
  return context;
}
