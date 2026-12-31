// Research proposals, newest first. The Research page and the home page both read this list.
// `href` is an HTML file in the project root; also add that file to vite.config.js.
export const proposals = [
  {
    id: 'residual-correction',
    href: './residual-correction.html',
    title: 'Pattern-Guided Residual Correction for Regression with Nonlinear Error Structures',
    topic: 'MACHINE LEARNING / REGRESSION',
    status: 'Working proposal, not peer reviewed',
    date: '31 December 2026',
    summary: 'When a linear model misses, does it miss in a predictable direction? This proposal learns that direction from the data and uses it to correct the prediction.',
    results: [
      { value: '9 of 10', label: 'datasets with lower mean RMSE than OLS, Lasso and Ridge' },
      { value: '20.22%', label: 'lower RMSE than OLS on Concrete, the best case' },
      { value: '5.48%', label: 'higher RMSE than OLS on Appliances Energy, the one failure' },
    ],
  },
];
