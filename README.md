# 🧠 Multimodal MRI Analysis for 3-Level Autism Severity Detection

[![Dataset](https://img.shields.io/badge/Dataset-ABIDE%20II%20(N%3D157%20Matched)-2563EB)](https://fcp-indi.s3.amazonaws.com/index.html#data/Projects/ABIDE2/RawData/)
[![ML Stack](https://img.shields.io/badge/Deep%20Learning-3D%20ResNet--18%20%2B%20GAT%20Fusion-059669)](src/train_step11f_multimodal.py)
[![Backend](https://img.shields.io/badge/Backend-FastAPI%20%2B%20Uvicorn-009688)](server.py)
[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite%208%20%2B%20Tailwind%204-38BDF8)](frontend/)
[![Streamlit](https://img.shields.io/badge/Alt%20UI-Streamlit%20Dashboard-FF4B4B)](app.py)
[![Status](https://img.shields.io/badge/Status-Academic%20Research%20Prototype-amber)](#-ethical-considerations--non-clinical-disclaimer)

**An end-to-end multimodal deep learning framework, explainability suite, and interactive neuroimaging web platform for classifying 3-level Autism Spectrum Disorder (ASD) symptom severity (`Low`, `Moderate`, `High`) from Structural T1-weighted MRI and Resting-State Functional MRI (rs-fMRI).**

> [!CAUTION]
> **Academic Research Prototype Only — Not for Clinical Diagnosis**
> This software, its trained models, and its visual dashboards are built strictly for academic research and methodological exploration using anonymized **ABIDE II** data. It is **not** a medical device or clinical diagnostic tool.

---

## 📋 Table of Contents
1. [What This Project Is All About](#-what-this-project-is-all-about)
2. [System Architecture Overview](#-system-architecture-overview)
3. [Dataset, Cohort Filtering & ADOS-2 Severity Mapping](#-dataset-cohort-filtering--ados-2-severity-mapping)
4. [Deep Learning Pipeline & Mathematical Formulation](#-deep-learning-pipeline--mathematical-formulation)
5. [Explainability & Neuroimaging Biomarkers](#-explainability--neuroimaging-biomarkers)
6. [Experimental Results & Benchmarks](#-experimental-results--benchmarks)
7. [Interactive Web Platform (React + FastAPI & Streamlit)](#-interactive-web-platform-react--fastapi--streamlit)
8. [Repository Structure](#-repository-structure)
9. [Quick Start: Installation & Running the Project](#-quick-start-installation--running-the-project)
10. [Academic References](#-academic-references)
11. [Ethical Considerations & Non-Clinical Disclaimer](#-ethical-considerations--non-clinical-disclaimer)

---

## 🎯 What This Project Is All About

Most machine learning pipelines in autism neuroimaging suffer from two major limitations:
1. **Binary Over-Simplification**: Classifying *ASD vs. Neurotypical Control* ignores the wide clinical spectrum of symptom severity within diagnosed individuals.
2. **Single-Modality Blindness**: Using only structural anatomy (sMRI) misses dynamic functional brain network interactions, while using only functional connectivity (rs-fMRI) misses localized cortical morphology.

### Our Solution
This repository implements a complete **end-to-end multimodal neuroimaging research system** on the multi-site **ABIDE II** dataset:
- **Structural MRI Stream**: A **3D ResNet-18** convolutional neural network processes $128 \times 128 \times 128$ MNI-aligned T1-weighted brain volumes to extract **512-D anatomical embeddings**.
- **Functional MRI Stream**: A 2-layer **Graph Attention Network (GAT)** operates on **62-node Harvard-Oxford Atlas** brain connectivity graphs (built from Fisher-z transformed Pearson correlations of ROI BOLD time-series) and projects them into **512-D functional embeddings**.
- **Dynamic Modality Attention Gating**: Instead of naive concatenation, a learned **Softmax Attention Gate** computes per-subject modality weights ($\alpha_{\text{struct}}, \alpha_{\text{func}}$) to dynamically balance structural anatomy vs. functional connectivity when predicting **Low**, **Moderate**, or **High** severity.
- **Neuroimaging Explainability**: Combines **3D Grad-CAM** (highlighting structural brain regions influencing ResNet-18) with **GAT Edge Attention Coefficients** and **Nilearn Glass-Brain Connectomes** (identifying dysregulated functional hubs).
- **Full-Stack Interactive Web Platform**: Includes a **FastAPI REST backend** ([`server.py`](server.py)) + **React 19 / Vite 8 / Tailwind CSS 4 web application** ([`frontend/`](frontend/)) with 9 dedicated neuroimaging workspaces, plus an alternative standalone **Streamlit dashboard** ([`app.py`](app.py)).

---

## 🏛️ System Architecture Overview

```mermaid
flowchart TD
    subgraph Ingestion ["1. ABIDE II Ingestion & Strict Cohort Alignment"]
        A1["ABIDE II Raw Repository (N = 1,007)"] --> A2["ADOS-2 CSS Filtered ASD Cohort (N = 228)"]
        A2 --> A3["QC Audit & Matched T1 + rs-fMRI Pairs (N = 157)"]
    end

    subgraph Streams ["2. Dual-Stream Neuroimaging Feature Extraction"]
        A3 --> S1["T1 Preprocessing: N4, Skull Strip, MNI152 (128³)"]
        S1 --> S2["3D ResNet-18 CNN (src/models/resnet3d.py)"]
        S2 --> S3["512-D Structural Embedding"]

        A3 --> F1["rs-fMRI: Friston-24, Scrubbing, Bandpass (0.01–0.1 Hz)"]
        F1 --> F2["62 Harvard-Oxford ROIs -> Fisher-z Matrix -> k-NN Graph"]
        F2 --> F3["2-Layer GAT (src/train_gat.py)"]
        F3 --> F4["512-D Functional Embedding"]
    end

    subgraph Fusion ["3. Softmax Modality Attention Fusion (src/train_step11f_multimodal.py)"]
        S3 --> M1["Linear(512 -> 256) + ReLU + Dropout"]
        F4 --> M2["Linear(512 -> 256) + ReLU + Dropout"]
        M1 & M2 --> M3["Softmax Attention Gate (alpha_struct, alpha_func)"]
        M3 --> M4["Fused 256-D Vector -> MLP (256 -> 64 -> 3)"]
        M4 --> M5["3-Level Severity: Low / Moderate / High"]
    end

    subgraph Platform ["4. Interactive Research Web Platform"]
        M5 --> P1["FastAPI REST Server (server.py :8000)"]
        P1 --> P2["React 19 + Vite Dashboard (frontend/ :3000)"]
        M5 -.-> P3["Alternative Streamlit App (app.py :8501)"]
    end
```

---

## 📊 Dataset, Cohort Filtering & ADOS-2 Severity Mapping

All neuroimaging and phenotypic data originate from the **Autism Brain Imaging Data Exchange II (ABIDE II)** across **16 imaging sites** (`USM_1`, `UCLA_1`, `UCD_1`, `TCD_1`, `SDSU_1`, `ONRC_2`, `OHSU_1`, `NYU_2`, `NYU_1`, `KUL_3`, `KKI_1`, `IU_1`, `IP_1`, `GU_1`, `EMC_1`, `BNI_1`).

### Four-Tier Cohort Filtering Funnel
| Stage | Cohort Size | Description |
| :--- | :---: | :--- |
| **Raw ABIDE II Repository** | `N = 1,007` | 516 ASD participants and 491 Neurotypical Controls across multi-site centers. |
| **ADOS-2 Severity Cohort** | `N = 228` | ASD subjects with valid **ADOS-2 Calibrated Severity Scores (CSS, 1–10)**. |
| **Step 4 Quality Control & Alignment** | `N = 157` | Strict 100% `participant_id` alignment between QC-passed T1 MRI and rs-fMRI. |
| **Stratified Train / Val / Test Splits** | `102 / 25 / 30` | Stratified by acquisition site and severity tier (`seed = 42`). |

### ADOS-2 CSS to 3-Class Severity Mapping
| Severity Class | ADOS-2 CSS Range | Matched Cohort (`N = 157`) | Train (`N = 102`) | Val (`N = 25`) | Held-Out Test (`N = 30`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Low Severity** | `1 – 4` | 27 (17.2%) | 19 | 3 | 5 |
| **Moderate Severity** | `5 – 7` | 66 (42.0%) | 44 | 9 | 13 |
| **High Severity** | `8 – 10` | 64 (40.8%) | 39 | 13 | 12 |

---

## ⚙️ Deep Learning Pipeline & Mathematical Formulation

The pipeline is divided into modular, reproducible scripts inside [`src/`](src/):

1. **Structural Branch (`3D ResNet-18`)** — [`src/models/resnet3d.py`](src/models/resnet3d.py), [`src/extract_157_structural_embeddings.py`](src/extract_157_structural_embeddings.py)
   - Processes `(B, 1, 128, 128, 128)` MNI152-registered T1 volumes (N4 bias-corrected, ANTsPyNet skull-stripped, Z-score normalized).
   - 7×7×7 Conv3D stem (64 channels) → 4 residual stages (`64 → 128 → 256 → 512`) → `AdaptiveAvgPool3d` → **512-D structural embedding**.

2. **Functional Branch (`2-Layer GAT`)** — [`src/build_brain_graphs.py`](src/build_brain_graphs.py), [`src/train_gat.py`](src/train_gat.py), [`src/extract_gat_embeddings.py`](src/extract_gat_embeddings.py)
   - Extracts BOLD time-series across **62 Harvard-Oxford Atlas ROIs** (48 cortical + 14 subcortical) after Friston-24 nuisance regression, WM/CSF regression, motion scrubbing ($FD > 0.5\text{ mm}$), and bandpass filtering ($0.01\text{–}0.1\text{ Hz}$).
   - Computes $62 \times 62$ Pearson correlations, applies Fisher-z transformation $z_{ij} = \frac{1}{2}\ln\left(\frac{1+r_{ij}}{1-r_{ij}}\right)$, and builds k-NN brain graphs with 5-D node features and absolute Fisher-z edge weights.
   - `GATBaseline` (`7,235` trainable parameters): `GATConv(5 → 16, heads=4)` → ELU → Dropout(0.2) → `GATConv(64 → 16, heads=4)` → Global Mean Pool → 64-D representation, deterministically projected to a **512-D functional embedding**.

3. **Multimodal Attention-Gated Fusion** — [`src/train_step11f_multimodal.py`](src/train_step11f_multimodal.py)
   - Projects each 512-D embedding into a shared 256-D latent space:
     $$\mathbf{h}_s = \text{ReLU}(\mathbf{W}_s \mathbf{e}_{\text{struct}} + \mathbf{b}_s), \qquad \mathbf{h}_f = \text{ReLU}(\mathbf{W}_f \mathbf{e}_{\text{func}} + \mathbf{b}_f)$$
   - Computes scalar modality attention scores and Softmax gating weights:
     $$[\alpha_s, \alpha_f] = \text{Softmax}\big([\mathbf{v}_s^\top \mathbf{h}_s,\; \mathbf{v}_f^\top \mathbf{h}_f]\big)$$
   - Combines and classifies via an MLP head (`279,813` trainable parameters):
     $$\mathbf{h}_{\text{fused}} = \alpha_s \mathbf{h}_s + \alpha_f \mathbf{h}_f \in \mathbb{R}^{256}, \qquad \hat{\mathbf{y}} = \text{Linear}_{64 \to 3}\big(\text{Dropout}_{0.3}(\text{ReLU}(\text{Linear}_{256 \to 64}(\mathbf{h}_{\text{fused}})))\big)$$
   - **Strict Anti-Leakage Protocol**: `StandardScaler` and class weights are fitted **exclusively on the 102 training subjects**, model selection uses **Validation Macro-F1** (best epoch: `5`, Val Macro-F1: `0.3869`), and the held-out test set (`N = 30`) is evaluated **once**.

---

## 🧪 Explainability & Neuroimaging Biomarkers

| Modality | Technique | Script / Artifact | Key Neurobiological Highlights |
| :--- | :--- | :--- | :--- |
| **Structural MRI** | **3D Grad-CAM** | [`src/gradcam_3d.py`](src/gradcam_3d.py), [`results/gradcam/`](results/gradcam/) | Localizes voxel-level gradients in the final 3D ResNet-18 conv layer (e.g., Superior Temporal Gyrus, Frontal Pole, Cerebellum). |
| **Functional MRI** | **GAT Attention & Connectomes** | [`results/explainability/`](results/explainability/) | Extracts top attention edges $\alpha_{ij}$ and ROI centrality across Default Mode, Salience (Insular Cortex), and Frontoparietal hubs. |
| **Multimodal Fusion** | **Modality Gating Weights** | [`results/multimodal/attention_analysis.csv`](results/multimodal/attention_analysis.csv) | Measures structural ($\alpha_s$) vs. functional ($\alpha_f$) reliance per participant and severity tier. |

<p align="center">
  <img src="results/gradcam/USM_1_29497_gradcam.png" alt="3D Grad-CAM Structural Activation Map" width="48%" />
  <img src="results/explainability/connectomes/sub-28855_gat_connectome.png" alt="GAT Functional Glass-Brain Connectome" width="48%" />
</p>

---

## 🏆 Experimental Results & Benchmarks

All metrics below are verified from [`results/multimodal/final_metrics.json`](results/multimodal/final_metrics.json), [`models/fmri_gcn/test_metrics.json`](models/fmri_gcn/test_metrics.json), and [`models/fmri_gat/test_metrics.json`](models/fmri_gat/test_metrics.json) on the frozen held-out test set (`N = 30`).

### Model Comparison (3-Class Severity on Held-Out Test Set, `N = 30`)
| Model | Modality Input | Test Accuracy | Macro Precision | Macro Recall | Macro F1 | Weighted F1 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **GCN Baseline** | rs-fMRI 62-Node Graph | 26.67% | 0.2864 | 0.2936 | 0.2689 | 0.2704 |
| **GAT Functional** | rs-fMRI 62-Node Graph | **40.00%** | **0.4273** | **0.3962** | **0.3738** | **0.4075** |
| **Multimodal Attention Fusion** | Structural T1 + rs-fMRI GAT | **40.00%** | 0.3693 | 0.3637 | 0.3592 | 0.4072 |

### Per-Class Multimodal Performance & Learned Attention Split
| Severity Class | Support (`N`) | Precision | Recall | F1-Score | Mean $\alpha_{\text{struct}}$ | Mean $\alpha_{\text{func}}$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Low Severity** | 5 | 0.1250 | 0.2000 | 0.1538 | 46.51% | 53.49% |
| **Moderate Severity** | 13 | 0.4444 | 0.3077 | 0.3636 | 45.27% | 54.73% |
| **High Severity** | 12 | **0.5385** | **0.5833** | **0.5600** | 53.88% | 46.12% |
| **Overall / Macro Avg** | **30** | **0.3693** | **0.3637** | **0.3592** | **48.92%** | **51.08%** |

<p align="center">
  <img src="results/multimodal/confusion_matrix.png" alt="Multimodal Confusion Matrix" width="46%" />
  <img src="results/roc_curves.png" alt="Baseline ROC Curves" width="48%" />
</p>

> **Key Takeaway:** High-severity ASD shows the strongest classification signal (`0.5600` F1), and **83.3% of errors** occur between adjacent severity tiers (`Low ↔ Moderate` or `Moderate ↔ High`). Overall modality attention is nearly balanced (**48.92% Structural** vs. **51.08% Functional**), with High-severity cases relying slightly more on structural anatomy (53.88%).

---

## 🌐 Interactive Web Platform (React + FastAPI & Streamlit)

### 1. Primary Full-Stack Web App (`server.py` + `frontend/`)
The React 19 + Vite 8 + Tailwind CSS 4 client communicates with the FastAPI REST server via `/api` proxy and provides **9 interactive research workspaces**:

| Route | Workspace | Capabilities |
| :--- | :--- | :--- |
| `/` | **Main Dashboard** | Subject selector (`N=30` test / `N=157` full cohort), severity prediction vs. ground truth, dynamic $\alpha_s / \alpha_f$ attention bars, orthogonal MRI slice viewer, Grad-CAM zones, FC heatmap, GAT network graph, and downloadable subject report. |
| `/visual-neuro` | **VisualNeuro Workspace** | Simultaneous multi-angle Axial, Coronal, and Sagittal MRI views with coordinate tracking, P-value/opacity controls, and ROI importance rankings. |
| `/comparison` | **Subject Comparison** | Side-by-side 3-subject comparison of T1 anatomical slices, functional graphs, and severity tiers. |
| `/connectivity` | **Functional Connectivity & Graph** | Full $62 \times 62$ Fisher-z correlation heatmap, Nilearn glass-brain connectomes, and top GAT attention-weighted edges. |
| `/explainability` | **Explainability & Biomarkers** | 3D Grad-CAM regional activation tables alongside GAT network hub centrality rankings. |
| `/predictions` | **Test Set Predictions** | Searchable, filterable evaluation table for all 30 held-out test participants. |
| `/performance` | **Performance & Benchmarks** | Confusion matrices, ablation comparisons (GCN vs. GAT vs. Multimodal), and per-class precision/recall/F1 metrics. |
| `/dataset` | **Dataset & Cohort Analysis** | ABIDE II cohort funnel, participant split directory (`N=157`), and 16-site scanner metadata. |
| `/research` | **Research Disclaimers & Ethics** | Formal non-clinical disclaimers, sample-size/imbalance limitations, and ADOS-2 vs. DSM-5 scope notes. |

#### Key FastAPI Endpoints (`http://localhost:8000/docs`)
- `GET /api/cohort/participants` — Returns `test_pids` (`N=30`) and `all_pids` (`N=157`)
- `GET /api/cohort/subject/{pid}` — Returns ground truth, predicted severity, split, and $\alpha_{\text{struct}} / \alpha_{\text{func}}$
- `GET /api/mri/slice/{pid}?plane=Axial&slice_index=64` — Contrast-windowed 2D PNG slice renderer
- `GET /api/connectivity/fc-matrix/{pid}` — $62 \times 62$ Fisher-z matrix + Harvard-Oxford ROI labels
- `GET /api/explainability/connectome-figure/{pid}` — Dynamic Nilearn glass-brain connectome render
- `GET /api/explainability/gat-connections/{pid}` & `/api/explainability/gat-regions` & `/api/explainability/gradcam`
- `GET /api/metrics/summary` & `GET /api/metrics/predictions`

### 2. Alternative Standalone Dashboard (`app.py`)
A single-command dark-navy **Streamlit** scientific dashboard (`streamlit run app.py`) offering multi-planar MRI inspection, ROI heatmaps, GAT graphs, and benchmark reporting.

---

## 📂 Repository Structure

```text
autism-detection-using-mri-scans/
├── server.py                        # FastAPI REST backend & MRI/connectome renderer
├── app.py                           # Alternative standalone Streamlit dashboard
├── requirements.txt                 # Python backend, neuroimaging & ML dependencies
├── REVIEW_README.md                 # Detailed viva & component reference guide
├── frontend/                        # React 19 + Vite 8 + Tailwind CSS 4 web app
│   ├── package.json
│   ├── vite.config.js               # Proxies /api -> http://localhost:8000
│   ├── public/                      # Static assets & diagnostic plots
│   └── src/
│       ├── pages/                   # 9 workspace pages
│       ├── features/                # Domain view modules
│       ├── components/              # MRIViewer, Heatmap, ConnectivityGraph, etc.
│       ├── hooks/                   # Global SubjectContext & cohort data hooks
│       └── services/                # REST API client & report exporter
├── src/                             # Offline ML & neuroimaging processing pipeline
│   ├── models/resnet3d.py           # PyTorch 3D ResNet-18 architecture
│   ├── shared_data_utils.py         # Centralized cohort & scanner metadata loader
│   ├── dataset_prep.py              # Stage 1: Phenotypic ingestion & stratified splits
│   ├── preprocess_t1.py             # Stage 2: N4, ANTsPy skull-strip, MNI152 128³
│   ├── preprocess_fmri.py           # Stage 3: Motion scrubbing & bandpass filtering
│   ├── extract_roi_timeseries.py    # Stage 3: 62 Harvard-Oxford ROI BOLD extraction
│   ├── build_functional_connectivity.py  # Stage 4: Pearson FC & Fisher-z matrices
│   ├── build_brain_graphs.py        # Stage 4: PyTorch Geometric brain graphs
│   ├── extract_157_structural_embeddings.py  # Stage 5: 3D ResNet 512-D embeddings
│   ├── extract_gat_embeddings.py    # Stage 5: GAT 512-D functional embeddings
│   ├── train_resnet3d.py            # 3D ResNet-18 training script
│   ├── train_gcn_baseline.py        # Baseline GCN model training
│   ├── train_gat.py                 # 2-Layer GAT training script
│   ├── train_step11f_multimodal.py  # Multimodal Softmax Attention Fusion training
│   ├── gradcam_3d.py                # 3D Grad-CAM structural explainability
│   ├── step12_final_evaluation.py   # Held-out test evaluation & metrics export
│   └── run_full_pipeline.py         # CLI pipeline orchestrator
├── data/                            # Cohort manifests, atlas metadata & sample scans
│   ├── metadata/                    # Harvard-Oxford 62 ROI names & MNI coordinates
│   ├── phenotypic/                  # ABIDE II phenotypic & train/val/test split CSVs
│   ├── features/                    # Extracted structural features CSV
│   └── preprocessed/structural/     # Preprocessed sample ABIDE II T1 volumes (.npy)
├── models/                          # Saved model configs & evaluation summaries
├── results/                         # Embeddings, predictions, plots & analysis reports
└── docs/                            # Dataset contracts & developer hand-off guides
```

---

## 🚀 Quick Start: Installation & Running the Project

### Prerequisites
- **Python** `3.10+`
- **Node.js** `18+` & **npm**

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/malawaderidhi-rm/autism-detection-using-mri-scans.git
cd autism-detection-using-mri-scans

# Create and activate a Python virtual environment (recommended)
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS / Linux:
# source .venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Install React frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Run the Full-Stack Web Application (Recommended)
Open **two terminals** from the repository root:

**Terminal 1 — Start the FastAPI Backend (`http://localhost:8000`):**
```bash
python -m uvicorn server:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 — Start the React + Vite Frontend (`http://localhost:3000`):**
```bash
cd frontend
npm run dev
```

Then open:
- **Web Dashboard:** [http://localhost:3000](http://localhost:3000)
- **Interactive API Docs (Swagger UI):** [http://localhost:8000/docs](http://localhost:8000/docs)

### 3. (Optional) Run the Standalone Streamlit Dashboard
```bash
streamlit run app.py
```
Open [http://localhost:8501](http://localhost:8501).

### 4. (Optional) Re-Run Training / Evaluation Scripts
> Note: Raw NIfTI MRI scans (`*.nii.gz`) and large model checkpoint files (`*.pt`, `*.pth`) are excluded from version control due to size. You can retrain the multimodal fusion head directly from the pre-aligned 157-subject embeddings included in `results/multimodal/`:

```bash
# Retrain Multimodal Attention Fusion on aligned 157-subject embeddings
python src/train_step11f_multimodal.py

# Run final held-out test set evaluation & reporting
python src/step12_final_evaluation.py
```

---

## 📚 Academic References

1. **ABIDE II Dataset**: Di Martino, A., et al. (2017). *The Autism Brain Imaging Data Exchange II: an open-access resource for boosting discovery science in autism spectrum disorders.* Scientific Data, 4, 170010.
2. **3D ResNet Architecture**: Hara, K., Kataoka, H., & Satoh, Y. (2018). *Can 3D ResNets be used for action recognition?* CVPR.
3. **Graph Attention Networks (GAT)**: Veličković, P., et al. (2018). *Graph Attention Networks.* ICLR.
4. **Harvard-Oxford Brain Atlas**: Desikan, R. S., et al. (2006). *An automated labeling system for subdividing the human cerebral cortex on MRI scans into gyral based regions of interest.* NeuroImage, 31(3), 968–980.
5. **Grad-CAM**: Selvaraju, R. R., et al. (2017). *Grad-CAM: Visual explanations from deep networks via gradient-based localization.* ICCV.
6. **ADOS-2 Calibrated Severity Scores**: Lord, C., et al. (2012). *Autism Diagnostic Observation Schedule, Second Edition (ADOS-2).* Western Psychological Services.

---

## ⚠️ Ethical Considerations & Non-Clinical Disclaimer

- **Not a Clinical Diagnostic Tool**: This codebase, its model weights, predictions, and dashboards must **never** be used for medical diagnosis, patient screening, clinical decision-making, or treatment planning.
- **Research-Defined Severity Bins**: The **Low**, **Moderate**, and **High** tiers are computational bins derived from ADOS-2 Calibrated Severity Scores and do **not** correspond to DSM-5 diagnostic support levels.
- **Data Privacy**: All neuroimaging data originate from the publicly available, HIPAA/IRB-compliant, de-identified ABIDE II dataset.
