// Turns the archived experiment files in reaserch_props/ into what the site needs:
//   src/data/residual-correction.json  data behind the charts
//   src/research/LICENSE.txt           license text shown on the page
//   public/research/*.pdf              the paper, linked from the page
//   test/fixtures/comparisons.csv      archived figures the tests check against
// The site never reads reaserch_props/ itself, so that folder can be deleted.
// It is only needed to run `npm run research:sync` after the research changes.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'reaserch_props');
const pack = join(source, 'Residual_Correction_Proposal_Package');

if (!existsSync(pack)) {
  console.error('reaserch_props/ is not here, so there is nothing to sync. The website works without it.');
  process.exit(1);
}

const METRICS = ['RMSE', 'MAE', 'R2'];

// These files contain no quoted commas, so a plain split is enough. Fail loudly if that changes.
function readCsv(path) {
  const text = readFileSync(path, 'utf8').replace(/^\uFEFF/, '').trim();
  if (text.includes('"')) throw new Error(`${path} has quoted fields; use a real CSV parser`);
  const [head, ...lines] = text.split(/\r?\n/);
  const columns = head.split(',');
  return lines.map((line) => {
    const cells = line.split(',');
    if (cells.length !== columns.length) throw new Error(`Unexpected column count in ${path}: ${line}`);
    return Object.fromEntries(columns.map((name, i) => [name, cells[i]]));
  });
}

const runs = readCsv(join(pack, 'results', 'runs.csv'));
const verification = JSON.parse(readFileSync(join(pack, 'analysis', 'verification.json'), 'utf8'));

const datasets = readCsv(join(pack, 'analysis', 'dataset_sources.csv')).map((info) => {
  const models = {};
  let signAccuracy = [];
  for (const model of ['OLS', 'L1', 'L2', 'Original', 'Updated']) {
    const rows = runs
      .filter((row) => row.dataset === info.dataset && row.model === model)
      .sort((a, b) => a.seed - b.seed);
    if (rows.length !== 10) throw new Error(`Expected 10 ${model} runs for ${info.dataset}, got ${rows.length}`);
    models[model] = Object.fromEntries(METRICS.map((metric) => [metric, rows.map((row) => Number(row[metric]))]));
    if (model === 'Updated') signAccuracy = rows.map((row) => Number(row.sign_balanced_accuracy));
  }
  return {
    id: info.dataset,
    name: info.dataset.replaceAll('_', ' '),
    rows: Number(info.rows_in_export),
    target: info.configured_target,
    source: info.source,
    url: info.source_url,
    note: info.qualification,
    models,
    signAccuracy,
  };
});

writeFileSync(
  join(root, 'src', 'data', 'residual-correction.json'),
  `${JSON.stringify({ datasets, checks: verification.passed_checks.map(({ check }) => check), notVerified: verification.not_verified })}\n`,
);

// Used by the tests, so they still run without reaserch_props/.
cpSync(join(pack, 'results', 'comparisons.csv'), join(root, 'test', 'fixtures', 'comparisons.csv'));
mkdirSync(join(root, 'public', 'research'), { recursive: true });
const paper = 'Residual_Correction_Research_Proposal.pdf';
cpSync(join(pack, 'proposal', paper), join(root, 'public', 'research', paper));
// Shown on the proposal page.
cpSync(join(source, 'LICENSE'), join(root, 'src', 'research', 'LICENSE.txt'));

console.log(`Wrote ${datasets.length} datasets.`);
