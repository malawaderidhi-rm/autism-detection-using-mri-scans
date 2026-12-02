import PageHeader from '../components/PageHeader';
import ExplainabilityView from '../features/explainability/ExplainabilityView';

export default function ExplainabilityPage() {
  return (
    <div>
      <PageHeader
        title="Multimodal Explainability & Biomarker Analysis"
        subtitle="3D ResNet-18 Grad-CAM activations, GAT graph node importance rankings, and modality attention gating weights"
      />
      <ExplainabilityView />
    </div>
  );
}
