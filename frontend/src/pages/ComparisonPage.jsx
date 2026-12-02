import PageHeader from '../components/PageHeader';
import ComparisonView from '../features/comparison/ComparisonView';

export default function ComparisonPage() {
  return (
    <div>
      <PageHeader
        title="State Viewer — Dynamic Multi-Subject Comparison"
        subtitle="Side-by-side comparative inspection of participant slice views, severity data, and connectivity graphs"
      />
      <ComparisonView />
    </div>
  );
}
