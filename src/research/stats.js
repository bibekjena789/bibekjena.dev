// Small numeric helpers shared by the benchmark charts and the simulation.

export const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

// Sample standard deviation (n - 1), matching the summary table in the paper.
export function sd(values) {
  const m = mean(values);
  return Math.sqrt(values.reduce((sum, value) => sum + (value - m) ** 2, 0) / (values.length - 1));
}

// Percentage reduction in error relative to a baseline. Positive is better. Equation 19.
export const gain = (model, baseline) => 100 * (1 - model / baseline);

export const meanGain = (dataset, model, baseline) =>
  gain(mean(dataset.models[model].RMSE), mean(dataset.models[baseline].RMSE));

export const splitGains = (dataset, model, baseline) =>
  dataset.models[model].RMSE.map((value, seed) => gain(value, dataset.models[baseline].RMSE[seed]));

// Number of splits where `model` has a strictly lower RMSE than every listed rival.
export const splitWins = (dataset, model, rivals) =>
  dataset.models[model].RMSE.filter((value, seed) =>
    rivals.every((rival) => value < dataset.models[rival].RMSE[seed])).length;

export const LINEAR = ['OLS', 'L1', 'L2'];

const plain = (value, digits) =>
  value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

// Metrics span 0.6 to 17,000, so pick decimals from the size of the number.
export function formatMetric(value) {
  const size = Math.abs(value);
  const digits = size >= 1000 ? 1 : size >= 100 ? 2 : size >= 1 ? 3 : 4;
  return plain(value, digits).replace('-', '−');
}

export function formatSigned(value, digits = 2) {
  const text = plain(Math.abs(value), digits);
  if (Number(text.replaceAll(',', '')) === 0) return text;
  return (value > 0 ? '+' : '−') + text;
}

export const formatPercent = (value, digits = 2) => `${formatSigned(value, digits)}%`;

// Clean axis ticks (1, 2 or 5 times a power of ten) that stay inside [low, high].
export function ticks(low, high, count = 5) {
  const raw = (high - low) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= raw * 0.999);
  const result = [];
  for (let i = Math.ceil(low / step - 1e-9); i * step <= high + step * 1e-9; i += 1) {
    result.push(Number((i * step).toPrecision(12)));
  }
  return result;
}
