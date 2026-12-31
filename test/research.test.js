import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { proposals } from '../src/data/research.js';
import { createRandom, correctOriginal, correctUpdated, fitLine, runExperiment, runTrials } from '../src/research/simulate.js';
import { LINEAR, mean, meanGain, splitWins } from '../src/research/stats.js';

const { datasets } = JSON.parse(readFileSync(new URL('../src/data/residual-correction.json', import.meta.url)));
const close = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) <= tolerance, `${a} is not close to ${b}`);

test('every proposal links to a page that exists', () => {
  for (const { href } of proposals) assert.ok(existsSync(new URL(`../${href}`, import.meta.url)), href);
});

test('charts reproduce the archived percentage comparisons and split wins', () => {
  const csv = readFileSync(new URL('./fixtures/comparisons.csv', import.meta.url), 'utf8');
  const rows = csv.trim().split(/\r?\n/).slice(1);
  assert.equal(rows.length, 60);
  for (const row of rows) {
    const [id, model, baseline, improvement, wins] = row.split(',');
    const dataset = datasets.find((d) => d.id === id);
    close(meanGain(dataset, model, baseline), Number(improvement), 1e-8);
    assert.equal(splitWins(dataset, model, [baseline]), Number(wins));
  }
});

test('headline figures match the proposal', () => {
  assert.equal(datasets.reduce((sum, d) => sum + splitWins(d, 'Updated', LINEAR), 0), 88);
  assert.equal(datasets.reduce((sum, d) => sum + splitWins(d, 'Updated', ['Original']), 0), 100);
  close(mean(datasets.map((d) => meanGain(d, 'Updated', 'OLS'))), 6.54, 0.005);
});

test('correction rules match the worked example in the proposal (Table 1)', () => {
  const table = [[0.1, 95, 96], [0.4, 95, 99], [0.5, 105, 100], [0.8, 105, 103], [0.95, 105, 104.5]];
  for (const [q, original, updated] of table) {
    close(correctOriginal(100, 5, q), original);
    close(correctUpdated(100, 5, q), updated);
  }
});

test('simulation is repeatable and its random numbers are uniform', () => {
  const settings = { scenario: 'curved', noise: 1.5, size: 400, seed: 7 };
  assert.deepEqual(runExperiment(settings).rmse, runExperiment(settings).rmse);
  const random = createRandom(1);
  close(mean(Array.from({ length: 20000 }, random)), 0.5, 0.01);
  const line = fitLine([{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }]);
  close(line.slope, 2);
  close(line.intercept, 1);
});

test('simulation behaves as the page describes', () => {
  const average = (scenario, noise, model) =>
    mean(runTrials({ scenario, noise, size: 1600, seed: 7 }, 60).map((gains) => gains[model]));
  assert.ok(average('curved', 1.5, 'Updated') > 20);
  assert.ok(average('saturating', 3, 'Updated') > 0 && average('saturating', 3, 'Original') < 0);
  assert.ok(Math.abs(average('wave', 1.5, 'Updated')) < 3);
  // With nothing to learn, a full step of R doubles the squared error: 1 - √2 = -41%.
  close(average('linear', 1.5, 'Original'), 100 * (1 - Math.SQRT2), 3);
  assert.ok(Math.abs(average('linear', 1.5, 'Updated')) < 2);
  assert.ok(average('skewed', 1.5, 'Updated') < -3);
});
