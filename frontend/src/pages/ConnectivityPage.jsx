import PageHeader from '../components/PageHeader';
import ConnectivityView from '../features/connectivity/ConnectivityView';

export default function ConnectivityPage() {
  return (
    <div>
      <PageHeader
        title="Functional Connectivity & GAT Graph Analysis"
        subtitle="Analysis of the 62-node Harvard-Oxford functional connectivity matrix and GAT graph attention edges"
      />
      <ConnectivityView />
    </div>
  );
}
