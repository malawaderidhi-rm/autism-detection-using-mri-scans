import PageHeader from '../components/PageHeader';
import VisualNeuroView from '../features/visual-neuro/VisualNeuroView';

export default function VisualNeuroPage() {
  return (
    <div>
      <PageHeader
        title="VisualNeuro — Advanced Activation & Region Workspace"
        subtitle="Multi-angle anatomical slice inspection and interactive brain region feature analysis"
      />
      <VisualNeuroView />
    </div>
  );
}
