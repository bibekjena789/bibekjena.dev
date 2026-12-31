// The proposal's method on made-up one-feature data, small enough to run live in
// the browser. It follows the notebook: fit OLS on 50% of rows, learn the residual
// sign and RMSE on 25%, score on the last 25%.
import { gain } from './stats.js';

export const X_RANGE = [-3, 3];

// `truth` is the noise-free relationship. `skewed` noise has mean zero but a long upper tail.
export const SCENARIOS = {
  curved: { label: 'Curved relationship', truth: (x) => 2 + x + 0.8 * x * x },
  saturating: { label: 'Levels off', truth: (x) => 10 * (1 - Math.exp(-(x + 3) / 1.5)) },
  wave: { label: 'Repeating wave', truth: (x) => 3 + 0.8 * x + 3 * Math.sin(3 * x) },
  linear: { label: 'Already linear', truth: (x) => 3 + 1.5 * x },
  skewed: { label: 'Linear, skewed noise', truth: (x) => 3 + 1.5 * x, skewed: true },
};

// Seeded generator (mulberry32), so the same settings always give the same data.
export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const normal = (random) =>
  Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

// Log-normal noise shifted and scaled to mean 0 and variance 1.
const SHAPE = 1;
const LOG_MEAN = Math.exp(SHAPE ** 2 / 2);
const LOG_SD = Math.sqrt((Math.exp(SHAPE ** 2) - 1) * Math.exp(SHAPE ** 2));
const skewedNoise = (random) => (Math.exp(SHAPE * normal(random)) - LOG_MEAN) / LOG_SD;

export function generate({ scenario, noise, size, seed }) {
  const random = createRandom(seed);
  const { truth, skewed } = SCENARIOS[scenario];
  return Array.from({ length: size }, () => {
    const x = X_RANGE[0] + (X_RANGE[1] - X_RANGE[0]) * random();
    return { x, y: truth(x) + noise * (skewed ? skewedNoise(random) : normal(random)) };
  });
}

export function fitLine(points) {
  const n = points.length;
  const mx = points.reduce((s, p) => s + p.x, 0) / n;
  const my = points.reduce((s, p) => s + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (const { x, y } of points) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
  }
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx };
}

// Solve a small linear system by Gaussian elimination with pivoting.
function solve(matrix, vector) {
  const a = matrix.map((row, i) => [...row, vector[i]]);
  const n = a.length;
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < n; row += 1) {
      if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
    }
    [a[col], a[pivot]] = [a[pivot], a[col]];
    for (let row = col + 1; row < n; row += 1) {
      const factor = a[row][col] / a[col][col];
      for (let k = col; k <= n; k += 1) a[row][k] -= factor * a[col][k];
    }
  }
  const x = Array(n).fill(0);
  for (let row = n - 1; row >= 0; row -= 1) {
    let sum = a[row][n];
    for (let k = row + 1; k < n; k += 1) sum -= a[row][k] * x[k];
    x[row] = sum / a[row][row];
  }
  return x;
}

export const sigmoid = (t) => 1 / (1 + Math.exp(-t));

// Logistic regression on x and x², using Newton's method. As in the notebook, x is
// standardized, squared, and the result standardized again. The unit
// L2 penalty (intercept excluded) is scikit-learn's default, which the notebook uses.
export function fitSign(xs, labels) {
  const n = xs.length;
  const scaler = (values) => {
    const m = values.reduce((s, v) => s + v, 0) / n;
    const s = Math.sqrt(values.reduce((t, v) => t + (v - m) ** 2, 0) / n) || 1;
    return (v) => (v - m) / s;
  };
  const scaleX = scaler(xs);
  const scaleSquare = scaler(xs.map((x) => scaleX(x) ** 2));
  const features = (x) => [1, scaleX(x), scaleSquare(scaleX(x) ** 2)];
  const rows = xs.map(features);
  let w = [0, 0, 0];

  for (let step = 0; step < 25; step += 1) {
    const gradient = [0, w[1], w[2]];
    const hessian = [[1e-9, 0, 0], [0, 1, 0], [0, 0, 1]];
    rows.forEach((row, i) => {
      const p = sigmoid(row[0] * w[0] + row[1] * w[1] + row[2] * w[2]);
      for (let j = 0; j < 3; j += 1) {
        gradient[j] += (p - labels[i]) * row[j];
        for (let k = 0; k < 3; k += 1) hessian[j][k] += p * (1 - p) * row[j] * row[k];
      }
    });
    const change = solve(hessian, gradient);
    w = w.map((value, j) => value - change[j]);
    if (Math.max(...change.map(Math.abs)) < 1e-8) break;
  }

  return (x) => {
    const row = features(x);
    return sigmoid(row[0] * w[0] + row[1] * w[1] + row[2] * w[2]);
  };
}

// The two rules from the proposal (equations 10 and 11). A tie at 0.5 adds R, as in the notebook.
export const correctOriginal = (f, R, q) => f + R * (q >= 0.5 ? 1 : -1);
export const correctUpdated = (f, R, q) => f + R * (2 * q - 1);

export function runExperiment(settings) {
  const data = generate(settings);
  const fitEnd = Math.round(data.length * 0.5);
  const calibrationEnd = Math.round(data.length * 0.75);
  const calibration = data.slice(fitEnd, calibrationEnd);
  const test = data.slice(calibrationEnd);

  const line = fitLine(data.slice(0, fitEnd));
  const baseline = (x) => line.intercept + line.slope * x;
  const residuals = calibration.map(({ x, y }) => y - baseline(x));
  const R = Math.sqrt(residuals.reduce((s, e) => s + e * e, 0) / residuals.length);
  const q = fitSign(calibration.map(({ x }) => x), residuals.map((e) => (e > 0 ? 1 : 0)));

  const predict = {
    OLS: baseline,
    Original: (x) => correctOriginal(baseline(x), R, q(x)),
    Updated: (x) => correctUpdated(baseline(x), R, q(x)),
  };
  const rmse = Object.fromEntries(Object.entries(predict).map(([name, model]) => [
    name,
    Math.sqrt(test.reduce((s, { x, y }) => s + (y - model(x)) ** 2, 0) / test.length),
  ]));

  return {
    test, line, R, q, predict, rmse,
    gains: { Original: gain(rmse.Original, rmse.OLS), Updated: gain(rmse.Updated, rmse.OLS) },
  };
}

// The same experiment on many fresh datasets.
export const runTrials = (settings, count) =>
  Array.from({ length: count }, (_, i) => runExperiment({ ...settings, seed: settings.seed * 1000 + i }).gains);
