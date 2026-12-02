import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SubjectProvider } from './hooks/useSubject';
import MainLayout from './layouts/MainLayout';

import DashboardPage from './pages/DashboardPage';
import VisualNeuroPage from './pages/VisualNeuroPage';
import ComparisonPage from './pages/ComparisonPage';
import ConnectivityPage from './pages/ConnectivityPage';
import ExplainabilityPage from './pages/ExplainabilityPage';
import PredictionPage from './pages/PredictionPage';
import PerformancePage from './pages/PerformancePage';
import DatasetPage from './pages/DatasetPage';
import ResearchPage from './pages/ResearchPage';

export default function App() {
  return (
    <SubjectProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="visual-neuro" element={<VisualNeuroPage />} />
            <Route path="comparison" element={<ComparisonPage />} />
            <Route path="connectivity" element={<ConnectivityPage />} />
            <Route path="explainability" element={<ExplainabilityPage />} />
            <Route path="predictions" element={<PredictionPage />} />
            <Route path="performance" element={<PerformancePage />} />
            <Route path="dataset" element={<DatasetPage />} />
            <Route path="research" element={<ResearchPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SubjectProvider>
  );
}
