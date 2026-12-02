import PageHeader from '../components/PageHeader';
import PredictionView from '../features/prediction/PredictionView';

export default function PredictionPage() {
  return (
    <div>
      <PageHeader
        title="Held-Out Test Set Predictions (N=30 Subjects)"
        subtitle="Complete breakdown of true vs predicted severity classes and modality attention gating weights"
      />
      <PredictionView />
    </div>
  );
}
