import PageHeader from '../components/PageHeader';
import ResearchView from '../features/research/ResearchView';

export default function ResearchPage() {
  return (
    <div>
      <PageHeader
        title="Scientific Disclaimers & Ethical Framing"
        subtitle="Operational guidelines for academic research framing, clinical non-diagnostic boundary, and explainability limitations"
      />
      <ResearchView />
    </div>
  );
}
