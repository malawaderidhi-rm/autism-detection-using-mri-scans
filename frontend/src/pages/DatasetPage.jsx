import PageHeader from '../components/PageHeader';
import DatasetView from '../features/dataset/DatasetView';

export default function DatasetPage() {
  return (
    <div>
      <PageHeader
        title="ABIDE II Dataset & Modeling Cohort Breakdown"
        subtitle="Distribution of participants across raw ABIDE II dataset, ADOS-2 severity cohort, and final multimodal train/val/test splits"
      />
      <DatasetView />
    </div>
  );
}
