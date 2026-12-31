# Experiment notebooks

Eleven notebooks for the [residual correction proposal](../README.md) by Bibek Jena.

- `Master_All_10.ipynb` runs all ten datasets. Start here.
- The other ten each run a single dataset, for isolated tests.

## Run on Kaggle or Colab

1. Import `Master_All_10.ipynb` and turn on internet access, which it needs to download the public datasets.
2. Choose **Run All**. A CPU is enough.
3. Check that `failures.csv` is empty, then save the exported results.

Every notebook uses seeds 0 to 9, splits rows into 50% fitting, 25% calibration and 25% test, and compares the Original and Updated models with OLS, Lasso and Ridge.

Keep new results separate from the archived ones in [`../results`](../results/README.md).

## License

[MIT](LICENSE), Copyright (c) 2026 Bibek Jena. The datasets keep their own terms.
