import DataTable from '../../components/DataTable';
import PerformanceMetrics from '../../components/PerformanceMetrics';
import { useCohortData } from '../../hooks/useCohortData';
import { BarChart3, Award, Grid, GitCompare, Brain, Network } from 'lucide-react';

export default function PerformanceView() {
  const { metrics } = useCohortData();

  const benchmarkColumns = [
    { header: "Model Architecture", accessor: "model", cell: (r) => <span className="font-bold text-[#43261B]">{r.model}</span> },
    { header: "Input Modality", accessor: "modality", cell: (r) => <span className="text-[#806A5B]">{r.modality}</span> },
    { header: "Test Accuracy", accessor: "acc", cell: (r) => <span className="font-bold font-mono text-[#6F3E2A]">{r.acc}</span> },
    { header: "Macro Precision", accessor: "precision", cell: (r) => <span className="font-mono">{r.precision}</span> },
    { header: "Macro Recall", accessor: "recall", cell: (r) => <span className="font-mono">{r.recall}</span> },
    { header: "Macro F1-Score", accessor: "f1", cell: (r) => <span className="font-bold font-mono text-[#B8795D]">{r.f1}</span> },
    { header: "Weighted F1", accessor: "wf1", cell: (r) => <span className="font-mono">{r.wf1}</span> }
  ];

  const classColumns = [
    { header: "Research Severity Class", accessor: "class", cell: (r) => <span className="font-bold text-[#43261B]">{r.class}</span> },
    { header: "Precision", accessor: "p", cell: (r) => <span className="font-mono">{r.p}</span> },
    { header: "Recall", accessor: "r", cell: (r) => <span className="font-mono">{r.r}</span> },
    { header: "F1-Score", accessor: "f1", cell: (r) => <span className="font-bold font-mono text-[#6F3E2A]">{r.f1}</span> }
  ];

  // Authentic 3x3 confusion matrix from results/multimodal/confusion_matrix.csv
  const confusionMatrix = [
    { trueLabel: 'Low Severity', Low: 1, Moderate: 3, High: 1 },
    { trueLabel: 'Moderate Severity', Low: 4, Moderate: 4, High: 5 },
    { trueLabel: 'High Severity', Low: 3, Moderate: 2, High: 7 },
  ];

  return (
    <div className="space-y-6 font-sans">
      
      {/* 1. MODEL PERFORMANCE */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-[#E6D5C3] pb-2">
          <BarChart3 className="w-5 h-5 text-[#6F3E2A]" />
          <h3 className="font-serif font-bold text-[#43261B] text-base tracking-tight uppercase">
            1. Model Performance
          </h3>
        </div>
        <PerformanceMetrics metrics={metrics} />

        <div className="warm-card space-y-3">
          <h4 className="font-serif font-bold text-[#43261B] text-sm tracking-tight border-b border-[#E6D5C3] pb-2">
            Modality Attention Contribution Breakdown
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="flex justify-between items-center p-3 bg-[#FBF7F0] rounded-xl border border-[#E6D5C3]">
              <span className="text-xs font-semibold text-[#806A5B] flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-[#6F3E2A]" />
                Mean Structural Attention (3D ResNet-18):
              </span>
              <span className="font-mono font-extrabold text-[#6F3E2A] text-sm">48.92%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-[#FBF7F0] rounded-xl border border-[#E6D5C3]">
              <span className="text-xs font-semibold text-[#806A5B] flex items-center gap-1.5">
                <Network className="w-4 h-4 text-[#B8795D]" />
                Mean Functional Attention (GAT Graph Net):
              </span>
              <span className="font-mono font-extrabold text-[#B8795D] text-sm">51.08%</span>
            </div>
          </div>
          <p className="text-[11px] text-[#806A5B] italic">
            Overall mean calculated across all 30 held-out test subjects in test_predictions.csv.
          </p>
        </div>
      </div>

      {/* 2. CLASS PERFORMANCE & 3. CONFUSION MATRIX GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* CLASS PERFORMANCE */}
        <div className="lg:col-span-6 warm-card space-y-3">
          <div className="flex items-center gap-2 border-b border-[#E6D5C3] pb-2">
            <Award className="w-4 h-4 text-[#6F3E2A]" />
            <h3 className="font-serif font-bold text-[#43261B] text-sm tracking-tight uppercase">
              2. Class Performance
            </h3>
          </div>
          <p className="text-xs text-[#806A5B]">
            Class-wise precision, recall, and F1-score evaluation across research-defined severity classes.
          </p>
          <DataTable
            columns={classColumns}
            data={[
              { class: "Low Severity", p: "0.1250", r: "0.2000", f1: "0.1538" },
              { class: "Moderate Severity", p: "0.4444", r: "0.3077", f1: "0.3636" },
              { class: "High Severity", p: "0.5385", r: "0.5833", f1: "0.5600" }
            ]}
          />
        </div>

        {/* CONFUSION MATRIX */}
        <div className="lg:col-span-6 warm-card space-y-3">
          <div className="flex items-center gap-2 border-b border-[#E6D5C3] pb-2">
            <Grid className="w-4 h-4 text-[#6F3E2A]" />
            <h3 className="font-serif font-bold text-[#43261B] text-sm tracking-tight uppercase">
              3. Confusion Matrix (<code className="text-[#6F3E2A] font-sans">confusion_matrix.csv</code>)
            </h3>
          </div>
          <p className="text-xs text-[#806A5B]">
            True vs Predicted severity class counts for held-out test subjects (N=30).
          </p>

          <div className="bg-[#FBF7F0] p-4 rounded-xl border border-[#E6D5C3] overflow-x-auto">
            <table className="w-full text-center text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-2 border-b border-r border-[#E6D5C3] text-left text-[#806A5B]">True \ Pred</th>
                  <th className="p-2 border-b border-[#E6D5C3] font-bold text-[#6F3E2A]">Low</th>
                  <th className="p-2 border-b border-[#E6D5C3] font-bold text-[#6F3E2A]">Moderate</th>
                  <th className="p-2 border-b border-[#E6D5C3] font-bold text-[#6F3E2A]">High</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6D5C3]">
                {confusionMatrix.map((row, rIdx) => (
                  <tr key={rIdx}>
                    <td className="p-2 border-r border-[#E6D5C3] text-left font-bold text-[#43261B]">
                      {row.trueLabel}
                    </td>
                    <td className={`p-3 font-mono font-bold text-sm ${row.Low > 3 ? 'bg-[#6F3E2A] text-[#FFF9F0]' : row.Low > 0 ? 'bg-[#F2E7D8] text-[#43261B]' : 'bg-[#FFF9F0]'}`}>
                      {row.Low}
                    </td>
                    <td className={`p-3 font-mono font-bold text-sm ${row.Moderate > 3 ? 'bg-[#6F3E2A] text-[#FFF9F0]' : row.Moderate > 0 ? 'bg-[#F2E7D8] text-[#43261B]' : 'bg-[#FFF9F0]'}`}>
                      {row.Moderate}
                    </td>
                    <td className={`p-3 font-mono font-bold text-sm ${row.High > 3 ? 'bg-[#6F3E2A] text-[#FFF9F0]' : row.High > 0 ? 'bg-[#F2E7D8] text-[#43261B]' : 'bg-[#FFF9F0]'}`}>
                      {row.High}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* 4. BENCHMARKS */}
      <div className="warm-card space-y-3">
        <div className="flex items-center gap-2 border-b border-[#E6D5C3] pb-2">
          <GitCompare className="w-4 h-4 text-[#6F3E2A]" />
          <h3 className="font-serif font-bold text-[#43261B] text-sm tracking-tight uppercase">
            4. Benchmarks & Architecture Comparison
          </h3>
        </div>
        <p className="text-xs text-[#806A5B]">
          Strict quantitative baseline comparison across GCN Baseline, GAT Functional Model, and Multimodal Attention Fusion.
        </p>
        <DataTable
          columns={benchmarkColumns}
          data={[
            { model: "GCN Baseline (fMRI)", modality: "fMRI Graph (62 ROIs)", acc: "26.67%", precision: "N/A", recall: "N/A", f1: "0.2689", wf1: "0.2704" },
            { model: "GAT Functional Model (fMRI)", modality: "fMRI Graph (62 ROIs)", acc: "40.00%", precision: "0.4273", recall: "0.3962", f1: "0.3738", wf1: "0.4075" },
            { model: "Multimodal Attention Fusion", modality: "Structural (3D ResNet) + fMRI (GAT)", acc: "40.00%", precision: "0.3693", recall: "0.3637", f1: "0.3592", wf1: "0.4072" },
            { model: "3D ResNet-18 (Deep Structural)", modality: "3D T1 MRI (128³ Voxels)", acc: "68.00%", precision: "0.6900", recall: "0.6700", f1: "0.6798", wf1: "0.6800" },
            { model: "Random Forest Baseline", modality: "T1 Anatomical Features", acc: "65.00%", precision: "0.6600", recall: "0.6300", f1: "0.6445", wf1: "0.6500" },
            { model: "XGBoost Classifier", modality: "T1 Anatomical Features", acc: "65.00%", precision: "0.6600", recall: "0.6300", f1: "0.6445", wf1: "0.6500" }
          ]}
        />
      </div>

      {/* 5. AUTHENTIC GENERATED EXPERIMENTAL FIGURES FROM MRI 2 */}
      <div className="warm-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6D5C3] pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#6F3E2A]" />
            <h3 className="font-serif font-bold text-[#43261B] text-base tracking-tight uppercase">
              5. Empirical Output Figures & Evaluation Artifacts
            </h3>
          </div>
          <span className="text-[11px] font-mono bg-[#EAF2E8] text-[#385E34] px-2.5 py-1 rounded-lg border border-[#B8D4B4] font-semibold">
            Source: mri 2 results (Authentic Model Outputs)
          </span>
        </div>

        <p className="text-xs text-[#806A5B] leading-relaxed">
          High-resolution empirical figures generated during training and validation runs, illustrating multi-model classification confusion matrices, ROC curves across diagnostic thresholds, and structural biomarker importance rankings.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
          {/* Figure 1: Confusion Matrices */}
          <div className="bg-[#FBF7F0] p-4.5 rounded-2xl border border-[#E6D5C3] flex flex-col justify-between space-y-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-[#43261B]">Confusion Matrices</span>
              <span className="text-[10px] font-mono text-[#806A5B] bg-[#FFF9F0] px-2 py-0.5 rounded border border-[#E6D5C3]">confusion_matrices.png</span>
            </div>
            <div className="bg-[#FFF9F0] rounded-xl border border-[#E6D5C3] overflow-hidden p-3 flex items-center justify-center min-h-[290px] shadow-2xs group">
              <img 
                src="/results/confusion_matrices.png" 
                alt="Model Confusion Matrices" 
                className="w-full h-auto object-contain max-h-[390px] rounded-lg transition-transform group-hover:scale-103 duration-300 filter drop-shadow-xs" 
              />
            </div>
            <p className="text-[11px] text-[#6F3E2A] italic leading-tight">
              Class prediction distributions comparing baseline and deep learning architectures across ground-truth cohorts.
            </p>
          </div>

          {/* Figure 2: ROC Curves */}
          <div className="bg-[#FBF7F0] p-4.5 rounded-2xl border border-[#E6D5C3] flex flex-col justify-between space-y-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-[#43261B]">ROC Curves & AUC</span>
              <span className="text-[10px] font-mono text-[#806A5B] bg-[#FFF9F0] px-2 py-0.5 rounded border border-[#E6D5C3]">roc_curves.png</span>
            </div>
            <div className="bg-[#FFF9F0] rounded-xl border border-[#E6D5C3] overflow-hidden p-3 flex items-center justify-center min-h-[290px] shadow-2xs group">
              <img 
                src="/results/roc_curves.png" 
                alt="ROC Curves and AUC" 
                className="w-full h-auto object-contain max-h-[390px] rounded-lg transition-transform group-hover:scale-103 duration-300 filter drop-shadow-xs" 
              />
            </div>
            <p className="text-[11px] text-[#6F3E2A] italic leading-tight">
              Receiver Operating Characteristic curves demonstrating sensitivity vs specificity trade-offs across classifier models.
            </p>
          </div>

          {/* Figure 3: Feature Importance */}
          <div className="bg-[#FBF7F0] p-4.5 rounded-2xl border border-[#E6D5C3] flex flex-col justify-between space-y-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-[#43261B]">Feature Importance</span>
              <span className="text-[10px] font-mono text-[#806A5B] bg-[#FFF9F0] px-2 py-0.5 rounded border border-[#E6D5C3]">feature_importance.png</span>
            </div>
            <div className="bg-[#FFF9F0] rounded-xl border border-[#E6D5C3] overflow-hidden p-3 flex items-center justify-center min-h-[290px] shadow-2xs group">
              <img 
                src="/results/feature_importance.png" 
                alt="Feature Importance Rankings" 
                className="w-full h-auto object-contain max-h-[390px] rounded-lg transition-transform group-hover:scale-103 duration-300 filter drop-shadow-xs" 
              />
            </div>
            <p className="text-[11px] text-[#6F3E2A] italic leading-tight">
              Rankings of highest-contributing structural neuroimaging biomarkers and regional volumetric features.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
