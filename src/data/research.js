// Research proposals, newest first. The Research page and the home page both read this list.
// `href` is an HTML file in the project root; also add that file to vite.config.js.
export const proposals = [
  {
    id: 'residual-correction',
    href: './residual-correction.html',
    title: 'Pattern-Guided Residual Correction for Regression with Nonlinear Error Structures',
    topic: 'MACHINE LEARNING / REGRESSION',
    status: 'Publicly published on Zenodo as an exploratory research proposal with a registered DOI. Formal academic peer review remains pending.',
    publication: {
      version: '0.1.0',
      doi: '10.5281/zenodo.25830544',
      url: 'https://doi.org/10.5281/zenodo.25830544',
      latestUrl: 'https://doi.org/10.5281/zenodo.25830543', // always opens the newest version
      code: 'https://github.com/bibekjena789/pattern-guided-residual-correction',
      orcid: 'https://orcid.org/0009-0003-8769-9431',
    },
    date: '31 December 2026',
    summary: 'When a linear model misses, does it miss in a predictable direction? This proposal learns that direction from the data and uses it to correct the prediction.',
    results: [
      { value: '9 of 10', label: 'datasets with lower mean RMSE than OLS, Lasso and Ridge' },
      { value: '20.22%', label: 'lower RMSE than OLS on Concrete, the best case' },
      { value: '5.48%', label: 'higher RMSE than OLS on Appliances Energy, the one failure' },
    ],
  },
];
