import { useState, useEffect } from 'react';
import { dataService } from '../services/dataService';

export function useCohortData() {
  const [metrics, setMetrics] = useState(null);
  const [testPredictions, setTestPredictions] = useState([]);
  const [gradCamSummary, setGradCamSummary] = useState([]);
  const [gatRegions, setGatRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function loadAllData() {
      try {
        setLoading(true);
        const [mRes, pRes, gRes, rRes] = await Promise.allSettled([
          dataService.getFinalMetrics(),
          dataService.getTestPredictions(),
          dataService.getGradCamSummary(),
          dataService.getGatRegions()
        ]);

        if (mounted) {
          if (mRes.status === 'fulfilled') setMetrics(mRes.value);
          if (pRes.status === 'fulfilled') setTestPredictions(pRes.value?.predictions || pRes.value || []);
          if (gRes.status === 'fulfilled') setGradCamSummary(gRes.value?.regions || gRes.value || []);
          if (rRes.status === 'fulfilled') setGatRegions(rRes.value?.regions || rRes.value || []);
        }
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadAllData();
    return () => { mounted = false; };
  }, []);

  return { metrics, testPredictions, gradCamSummary, gatRegions, loading, error };
}
