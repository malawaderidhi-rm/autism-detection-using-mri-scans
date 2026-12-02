import PageHeader from '../components/PageHeader';
import PerformanceView from '../features/performance/PerformanceView';

export default function PerformancePage() {
  return (
    <div>
      <PageHeader
        title="Verified Model Performance & Benchmarks"
        subtitle="Strict comparison across GCN Baseline, GAT Functional Model, and Multimodal Attention Fusion"
      />
      <PerformanceView />
    </div>
  );
}
