# Pattern-Guided Residual Correction — Working proposal and benchmark

This package resumes the 10-dataset research experiment using the user's uploaded run outputs. It includes a publication-style working proposal with equations, the original/updated algorithms, dataset-specific test cases, actual scores, figures, limitations and references.

## Main findings

- 10 public datasets, 100 dataset/seed splits, 500 model-run rows.
- Updated Model has lower mean RMSE than OLS, L1 and L2 on 9 of 10 datasets. It jointly beats them in 88/100 split trials.
- Updated beats Original on RMSE in all 100 split trials.
- Equal-dataset macro-average RMSE reduction: 6.54% vs OLS, 6.73% vs Lasso, 6.56% vs Ridge.
- Best versus OLS: Concrete (+20.22%). Worst: Appliances Energy (-5.48%).
- Energy Efficiency is a public simulation dataset; the nine other datasets represent observations or experimental measurements.
- All uploaded summary/percentage/win calculations were independently recomputed. Source notebook code was inspected. Independent retraining on the raw datasets and broader leakage/nonlinearity checks are not yet complete.

## Contents

- **proposal/** — Editable DOCX and matching PDF.
- **notebooks/** — Original eleven notebooks, recovered unchanged from the saved Kaggle notebook archive. Master_All_10.ipynb already contains all ten datasets; its Run All trains them internally. The dataset-specific notebooks are optional.
- **results/** — Uploaded run-level and aggregate CSV files, including failure listing; preserved without alteration.
- **figures/** — 30 submitted PNG metric charts, the submitted combined graphs.pdf, and three newly calculated proposal illustrations.
- **analysis/** — Source links, result verification script, figure generator, recomputed summaries and percentage/win calculations, verification JSON and source checksums.
- **Audit_Results.ipynb** — Result-only verification and graph PDF creation with a download link.
- **requirements.txt** — Dependencies for the preserved notebooks and result audit (not an exact locked environment).

## Run on Kaggle / Colab

1. Extract this ZIP.
2. Import notebooks/Master_All_10.ipynb. Enable Internet to fetch public datasets and install dependencies. CPU is sufficient but processing time varies.
3. Run All. The master notebook contains ten dataset configurations, uses ten seeds and runs each twice for its repeat check. It exports results.zip, figures, comparisons and failures. Keep this new ZIP separate from the original input archived here.
4. To audit the original results offline, from the extracted package root run:
   ```bash
   python analysis/audit_results.py
   python analysis/make_figures.py
   ```
   Or open Audit_Results.ipynb in that directory and Run All. It recreates the result summaries and offers a PDF graph download.

## Formulas

Baseline f(x), signed residual e = y − f(x), calibration RMSE R, and estimated sign probability q(x) = P(e > 0 | x).
Original = f(x) + R × (2 × 1[q(x) >= 0.5] − 1).
Updated = f(x) + R × (2q(x) − 1).
RMSE reduction (%) = 100 × (1 − mean model RMSE / mean baseline RMSE).
MAE is mean absolute error; R² is coefficient of determination, not accuracy; sign balanced accuracy averages positive and nonpositive recall.

## Release status

Working proposal with checked aggregate experimental evidence, not a completed confirmatory or peer-reviewed paper. The notebooks and raw-data versions actually executed on Kaggle were not logged in the results archive; the recovered saved source is consistent with its structure. The repeat-run logs and exact dependency/data versions are not in the export. Neither claims of verified novelty nor universal superiority are supported. Before publication, independently retrain with versioned datasets, retain predictions/split IDs, add strong nonlinear baselines, check temporal/group/spatial leakage and evaluate uncertainty with an appropriate design. Public source links are in analysis/dataset_sources.csv; no private raw datasets are included.
