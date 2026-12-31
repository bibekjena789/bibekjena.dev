# Experiment results

The original export from the ten-dataset benchmark in the [residual correction proposal](../README.md) by Bibek Jena.

| File | Contents |
| --- | --- |
| `runs.csv` | 500 rows: 10 datasets × 10 seeds × 5 models, with RMSE, MAE, R² and residual-sign balanced accuracy |
| `summary.csv` | Mean and sample standard deviation for each dataset and model |
| `comparisons.csv` | RMSE reduction (%) and split wins against OLS, L1 (Lasso) and L2 (Ridge) |
| `failures.csv` | Datasets that failed to run (none) |
| `graphs.pdf`, `*.png` | One chart per dataset and metric |

Lower is better for RMSE and MAE; higher is better for R². Units differ by dataset, so compare percentages rather than raw errors across datasets.

Copyright (c) 2026 Bibek Jena, all rights reserved. The software's MIT License does not cover these files.
