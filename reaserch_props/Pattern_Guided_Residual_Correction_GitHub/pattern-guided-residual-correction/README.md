# Pattern-Guided Residual Correction

**An exploratory benchmark for regression with nonlinear error structures**

Bibek Jena · Research software and working proposal · Version 0.1.0

[Research proposal (PDF)](paper/Research_Proposal.pdf) | [Editable proposal (Word)](paper/Research_Proposal.docx) | [Master experiment notebook](notebooks/Master_All_10.ipynb) | [Combined result plots](graphs/graphs.pdf) | [Verification record](verification/verification.json)

> Research status: an exploratory working proposal, not a peer-reviewed paper. Aggregate checks have passed; independent raw-data replication and verification of originality remain outstanding.

## Research problem

Linear models can leave learnable structure in their residuals. This project tests whether input features can predict the direction of a residual and whether a signed calibration RMSE adjustment improves predictions on unseen observations. A second variant weights the adjustment by estimated residual-sign probability.

## Mathematical approach

Let the fitted baseline be $f(x)$, observed target $y$, and residual $e=y-f(x)$. Let $R$ be RMSE estimated on the calibration subset, and $q(x)$ the estimated probability that the residual is positive.

**Original Model (hard correction)**

$$
f^O(x) = f(x) + R\bigl(2\mathbf{1}[q(x)\geq 0.5]-1\bigr)
$$

**Updated Model (probability-weighted correction)**

$$
f^U(x) = f(x) + R\bigl(2q(x)-1\bigr)
$$

The correction is complementary to regularization, not another coefficient penalty. For any correction $c$, the change in squared error is $(e-c)^2-e^2=c^2-2ec$. The correction improves expected squared error only when $2E[ec]>E[c^2]$.

![Theoretical correction rule](graphs/proposal_correction_rule.png)

## Benchmark

Ten public datasets, ten random splits per dataset, five regression methods (Original, Updated, OLS, Lasso/L1 and Ridge/L2), and 500 archived model-run rows. Energy Efficiency is a building simulation dataset; the other nine are observational or experimental datasets. Data sources and target definitions are listed in [dataset_sources.csv](dataset_sources.csv).

In the saved results, the Updated Model:
- achieves lower mean RMSE than all three conventional baselines on **9 of 10 datasets**;
- jointly beats them on **88 of 100 splits**;
- has lower RMSE than the Original Model in **100 of 100 splits**.

### Mean RMSE reduction

| Dataset | Updated vs OLS | Updated vs L1 | Updated vs L2 |
|---|---:|---:|---:|
| Concrete | +20.22% | +20.23% | +20.26% |
| Airfoil | +12.88% | +12.88% | +12.88% |
| Bike Sharing | +10.76% | +10.76% | +10.77% |
| California Housing | +9.89% | +11.21% | +9.92% |
| Power Plant | +6.20% | +6.20% | +6.20% |
| Texas Housing | +5.28% | +5.31% | +5.29% |
| Energy Efficiency | +2.85% | +3.09% | +2.87% |
| Wine Quality | +1.69% | +1.99% | +1.69% |
| Diamonds | +1.11% | +1.12% | +1.22% |
| Appliances Energy | -5.48% | -5.48% | -5.48% |
| **Equal-dataset average** | **+6.54%** | **+6.73%** | **+6.56%** |

Positive values are reductions in mean RMSE; negative values are deterioration. The macro-average gives each dataset equal weight. Appliances Energy is the failure case. See [run-level metrics](results/runs.csv), [aggregate statistics](results/summary.csv) and [percentage comparisons](results/comparisons.csv) for unrounded values. R² is not classification accuracy.

![Original and updated model improvements over OLS](graphs/proposal_rmse_improvement.png)

## Repository contents

| Directory/file | Purpose |
|---|---|
| [paper/](paper/) | Original working proposal, PDF and editable DOCX |
| [notebooks/](notebooks/) | Master notebook, 10 individual experiments, result-audit notebook |
| [src/](src/) | Python training, aggregate audit and figure generation |
| [results/](results/) | Archived experiment results; unchanged source CSVs |
| [graphs/](graphs/) | 30 metric plots, 3 proposal figures and combined PDF |
| [verification/](verification/) | Recomputed summaries, verification JSON, source archive fingerprints and audit report |
| [dataset_sources.csv](dataset_sources.csv) | Public dataset sources, configured target and exclusions |
| [CITATION.cff](CITATION.cff) | Machine-readable citation metadata |
| [NOTICE.md](NOTICE.md) | License scope, data rights and publication review |
| [.github/workflows/audit.yml](.github/workflows/audit.yml) | Offline aggregate checks on GitHub Actions |

The preserved paper mentions legacy folders named analysis/ and figures/. In this GitHub layout, scripts moved to src/, audit results to verification/, plots to graphs/ and the dataset source CSV to the repository root. The original paper was not rewritten; use the instructions below for the new paths.

## Reproduce the experiments

Python 3.11 is recommended. The dependency file is a compatible dependency list, not the original Kaggle environment lock; exact historical versions and raw dataset snapshots are unavailable in the export.

### Kaggle / Google Colab

Open [Master_All_10.ipynb](notebooks/Master_All_10.ipynb) in Kaggle or Colab. Enable internet for public dataset acquisition. Run All executes the ten datasets and two repeat executions per dataset. The notebook retains the first result of each repeat check. Individual notebooks are optional. Fresh outputs and archives go under new_training_results/ (or /kaggle/working/new_training_results/ in Kaggle) and never replace the tracked archive. Check the new failures.csv and verify all ten datasets finished.

### Local execution (Windows PowerShell)

~~~powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python src/train_all.py
~~~

The full benchmark downloads public sources and may take time. The CLI writes to new_training_results/CLI_Master_All_10/. Original files in results/ remain unchanged. For Jupyter, run jupyter lab after installing dependencies.

### Verify existing scores without retraining

~~~bash
python -m pip install numpy pandas matplotlib
python src/audit_results.py
python src/make_figures.py
~~~

Or run [Audit_Results.ipynb](notebooks/Audit_Results.ipynb) to recompute summaries and download the generated PDF. Open the notebook from the extracted repository. The offline audit checks row coverage, duplicate keys, metrics, implied target variance, summary means/standard deviations, percentages and split wins. It does not establish independent model accuracy from raw predictions. It refreshes derived verification outputs and figures, not archived result CSVs.

## Method and limitations

The benchmark uses approximately 50% fitting, 25% calibration and 25% test rows; baseline pipelines and hyperparameter search use fitting data, and the residual classifier/scale use calibration rows. Random splits are not future-forecasting evaluations. They overlap; split wins do not establish statistical significance. Source-data versions, raw predictions, independent leakage checks, nonlinear baselines and a targeted literature review are still needed. The Updated Model is not claimed to outperform every nonlinear model.

## Citation and license

Suggested software citation: Jena, B. (2026). *Pattern-Guided Residual Correction for Regression with Nonlinear Error Structures* (version 0.1.0) [Research software and benchmark]. Update the citation with the repository URL, actual release date, ORCID and DOI if/when available. Do not invent identifiers.

The proposed [MIT License](LICENSE) applies to the original software and code documentation, subject to confirmation by the rights holder. See [NOTICE.md](NOTICE.md) for paper/data rights, use of AI assistance and publication review. Verify all authorship and permission details before publishing.

## Feedback

Independent checks, reproducibility reports, critiques and comparisons with strong nonlinear regression baselines are welcome. Please report dataset/version, seeds, environment, failures and full metrics when reproducing results.
