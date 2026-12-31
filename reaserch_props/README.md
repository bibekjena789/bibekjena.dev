# Research proposals by Bibek Jena

This folder holds the research behind the [Research page](../research.html) of bibekjena.dev.

## Proposals

| Topic | Proposed by | Status |
| --- | --- | --- |
| [Pattern-Guided Residual Correction for Regression with Nonlinear Error Structures](Residual_Correction_Proposal_Package/README.md) | Bibek Jena | Working proposal, 31 December 2026. Not peer reviewed. |

### In short

A straight-line model can miss in a predictable direction. This proposal trains a second, small model to estimate the probability `q(x)` that the first model's prediction `f(x)` is too low, then moves the prediction by up to one calibration RMSE, `R`:

- **Original Model:** `f(x) + R` when `q(x) >= 0.5`, otherwise `f(x) - R`
- **Updated Model:** `f(x) + R * (2q(x) - 1)`

On ten public datasets with ten random splits each, the Updated Model had a lower mean RMSE than OLS, Lasso and Ridge on nine datasets, and beat all three together on 88 of 100 splits. The best result was Concrete (20.22% lower RMSE than OLS). It failed on Appliances Energy (5.48% higher).

The results are exploratory. They have not been reproduced from raw data, compared with strong nonlinear models, or checked for novelty against the literature.

## What is in each folder

| Folder | Contents |
| --- | --- |
| [Residual_Correction_Proposal_Package](Residual_Correction_Proposal_Package/README.md) | The proposal (PDF and Word), results, figures and audit. The website is built from this folder. |
| [Pattern_Guided_Residual_Correction_GitHub](Pattern_Guided_Residual_Correction_GitHub/README.md) | The same work laid out as a standalone GitHub repository. |
| [Kaggle_11_Research_Notebooks](Kaggle_11_Research_Notebooks/README.md) | The eleven notebooks: one master and one per dataset. |
| [results](results/README.md) | The original experiment export: CSV files and 30 metric charts. |

Each `.zip` file is the archive its folder was extracted from.

## Updating the website

From the website's root folder:

~~~sh
npm run research:sync
~~~

This rebuilds the chart data and copies the paper (PDF) from `Residual_Correction_Proposal_Package`. The website does not read this folder directly, so it still works if the folder is deleted before uploading. Keep a copy: this is the original research. To list another proposal on the Research page, add an entry to `src/data/research.js`.

## License

The software (scripts and notebooks) is released under the [MIT License](LICENSE), Copyright (c) 2026 Bibek Jena.

The MIT License does not cover the written proposal, its figures or the result files: Copyright (c) 2026 Bibek Jena, all rights reserved. You are welcome to cite them. The public datasets belong to their own publishers; see [dataset_sources.csv](Residual_Correction_Proposal_Package/analysis/dataset_sources.csv). The research was developed with AI assistance, as recorded in [NOTICE.md](Pattern_Guided_Residual_Correction_GitHub/pattern-guided-residual-correction/NOTICE.md).

## Citation

Jena, B. (2026). *Pattern-Guided Residual Correction for Regression with Nonlinear Error Structures* (version 0.1.0). Working proposal.
