import { profile } from '../data/profile.js';
import { proposals } from '../data/research.js';
import data from '../data/residual-correction.json';
import { asset } from '../utils/asset.js';
import { CompleteTable, DatasetExplorer, Results, SignChart, SourcesTable } from './Benchmark.jsx';
import CopyCitation from './CopyCitation.jsx';
import license from './LICENSE.txt?raw';
import MethodAnimation from './MethodAnimation.jsx';
import Publication from './Publication.jsx';
import RuleExplorer from './RuleExplorer.jsx';
import Simulation from './Simulation.jsx';
import { formatPercent, LINEAR, mean, meanGain, splitWins } from './stats.js';
import { Equation, Tex } from './Tex.jsx';

const proposal = proposals.find(({ id }) => id === 'residual-correction');

const { datasets, checks, notVerified } = data;
const datasetWins = datasets.filter((d) => LINEAR.every((b) => meanGain(d, 'Updated', b) > 0)).length;
const jointWins = datasets.reduce((sum, d) => sum + splitWins(d, 'Updated', LINEAR), 0);
const average = (model, baseline) => mean(datasets.map((d) => meanGain(d, model, baseline)));
const totalRows = datasets.reduce((sum, d) => sum + d.rows, 0);

const totalRuns = datasets.reduce((sum, d) => sum + Object.values(d.models).reduce((n, m) => n + m.RMSE.length, 0), 0);

const PDF = asset('research/Residual_Correction_Research_Proposal.pdf');

const CONTENTS = [
  ['publication', 'Publication'],
  ['problem', 'Problem'],
  ['method', 'Method'],
  ['rule', 'Try the rule'],
  ['simulation', 'Simulation'],
  ['experiment', 'Experiment'],
  ['results', 'Results'],
  ['validation', 'Limits and checks'],
  ['license', 'Citation and license'],
];

// Full-width band. Alternate bands are tinted in the stylesheet.
function Section({ id, title, intro, children }) {
  return (
    <section id={id} className="band" aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <header className="band-head reveal">
          <h2 id={`${id}-title`}>{title}</h2>
          {intro && <p>{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}

function Stat({ value, unit, label, detail }) {
  return (
    <div className="stat">
      <dt>{label}<small>{detail}</small></dt>
      <dd>{value}<span>{unit}</span></dd>
    </div>
  );
}

export default function ProposalPage() {
  return (
    <article className="paper">
      <header id="top" className="wrap paper-hero">
        <div className="paper-hero-copy">
          <p className="paper-back"><a href="./research.html">← All research</a></p>
          <h1><span className="nowrap">Pattern-guided</span> <em>residual correction</em></h1>
          <p className="paper-question">Can a model learn when it is likely to guess too low or too high, and use that to improve its prediction?</p>
          <p className="research-meta">
            Proposed by <strong>{profile.name}</strong> · {proposal.date}<br />
            {proposal.status}
          </p>
          <div className="actions">
            <a className="button primary" href="#simulation">Run the simulation</a>
            <a className="button secondary" href={PDF}>Read the paper (PDF)</a>
          </div>
        </div>
        <MethodAnimation />
      </header>

      <dl className="wrap stats">
        <Stat value={datasetWins} unit={`/${datasets.length}`} label="Datasets improved" detail="Lower mean RMSE than OLS, Lasso and Ridge" />
        <Stat value={average('Updated', 'OLS').toFixed(2)} unit="%" label="Average RMSE reduction" detail="Against OLS, every dataset weighted equally" />
        <Stat value={jointWins} unit="/100" label="Splits won" detail="Beat all three baselines at once" />
        <Stat value={totalRows.toLocaleString('en-US')} label="Rows of data" detail="Across ten public datasets" />
      </dl>

      <nav className="paper-nav" aria-label="On this page">
        <div className="wrap">
          {CONTENTS.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </div>
      </nav>

      <Section id="publication" title="Research publication">
        <Publication
          proposal={proposal}
          facts={[
            ['Datasets', datasets.length],
            ['Model runs', totalRuns],
            ['Source observations', totalRows.toLocaleString('en-US')],
          ]}
        />
      </Section>

      <Section
        id="problem" title="A straight line misses in a pattern"
        intro="Linear regression draws the best straight fit through data. If the real relationship curves, the fit guesses too low in some places and too high in others. This proposal asks whether that direction can be predicted from the inputs alone."
      >
        <div className="grid-2">
          <div className="panel reveal">
            <h3>Measure the miss</h3>
            <p>The baseline is ordinary least squares (OLS), a weighted sum of the inputs:</p>
            <Equation number={1}>{'f(x) = \\beta_0 + \\beta^{T} x'}</Equation>
            <p>The residual is the gap between the real value and the prediction:</p>
            <Equation number={2}>{'e_i = y_i - f(x_i)'}</Equation>
            <div className="signs">
              <p><strong>+e</strong> The line guessed too low</p>
              <p><strong>−e</strong> The line guessed too high</p>
            </div>
          </div>
          <div className="panel reveal">
            <h3>How this differs from Lasso and Ridge</h3>
            <p>OLS minimises average squared error. Lasso and Ridge add a penalty on large coefficients:</p>
            <Equation number={3}>{'J_0(\\beta) = \\tfrac{1}{n}\\textstyle\\sum_i \\bigl(y_i - f(x_i)\\bigr)^2'}</Equation>
            <Equation number={4}>{'J_1(\\beta) = J_0(\\beta) + \\lambda \\textstyle\\sum_j |\\beta_j|'}</Equation>
            <Equation number={5}>{'J_2(\\beta) = J_0(\\beta) + \\lambda \\textstyle\\sum_j \\beta_j^2'}</Equation>
            <p>Those penalties make a linear model steadier, but it stays linear in its inputs. Residual correction works on what the line leaves behind, so it can be used alongside them.</p>
          </div>
        </div>
        <h3>Research questions</h3>
        <ol className="questions">
          <li>Can the inputs predict the residual sign better than guessing?</li>
          <li>Does a fixed correction of one RMSE reduce the error?</li>
          <li>Does weighting the correction by probability avoid overcorrecting, and beat OLS, Lasso and Ridge?</li>
        </ol>
      </Section>

      <Section
        id="method" title="Learn the direction, then correct"
        intro="A second, small model estimates which way the first one will miss. Two ways of using that estimate are compared."
      >
        <div className="grid-2">
          <div className="panel reveal">
            <h3>1. Learn the direction</h3>
            <p>Logistic regression estimates the probability that the residual is positive:</p>
            <Equation number={7}>{'q(x) = \\frac{1}{1 + e^{-(a_0 + a^{T}\\phi(x))}}'}</Equation>
            <p><Tex>{'\\phi(x)'}</Tex> holds the numeric inputs, their squares and pairwise products, plus the categories. This lets the classifier follow curves the line cannot.</p>
          </div>
          <div className="panel reveal">
            <h3>2. Measure the usual size of a miss</h3>
            <p>This is the RMSE on calibration rows that were not used to fit the line:</p>
            <Equation number={8}>{'R = \\sqrt{\\frac{1}{n_c}\\sum_i e_i^2}'}</Equation>
            <p>RMSE is in the same units as the prediction, so it can be added to it directly.</p>
          </div>
          <div className="panel original reveal">
            <h3>3a. Original Model: a fixed step</h3>
            <Equation number={10}>{'f^{O}(x) = f(x) + R\\,\\bigl(2\\cdot\\mathbf{1}[q(x) \\ge 0.5] - 1\\bigr)'}</Equation>
            <p>Always moves by the full <Tex>{'R'}</Tex>, even when the classifier is barely sure.</p>
            <p className="chips"><span>q below 0.5: subtract R</span><span>q of 0.5 or more: add R</span></p>
          </div>
          <div className="panel updated reveal">
            <h3>3b. Updated Model: a weighted step</h3>
            <Equation number={11}>{'f^{U}(x) = f(x) + R\\,\\bigl(2q(x) - 1\\bigr)'}</Equation>
            <p>Moves in proportion to its confidence, and never by more than <Tex>{'R'}</Tex>.</p>
            <p className="chips"><span>q = 0.5: no change</span><span>q near 1: add almost R</span></p>
          </div>
        </div>
      </Section>

      <Section
        id="rule" title="Try the rule"
        intro="Change the four values to see both corrections for one prediction. It starts with an example from the proposal: a baseline of 100, an RMSE of 5 and a true value of 103."
      >
        <RuleExplorer />
        <h3>When a correction helps</h3>
        <div className="grid-2 plain">
          <div>
            <p>For a correction <Tex>{'c'}</Tex>, the squared error changes by:</p>
            <Equation number={12}>{'(e - c)^2 - e^2 = c^2 - 2ec'}</Equation>
            <p>So the average squared error falls only when:</p>
            <Equation number={13}>{'2\\,\\mathbb{E}[e\\,c] > \\mathbb{E}[c^2]'}</Equation>
            <p>The right direction is not enough; the step must also be the right size. A fixed step adds error whenever the true miss is smaller than half of <Tex>{'R'}</Tex>.</p>
          </div>
          <div>
            <p>The best possible correction for a fixed baseline is the average residual at each <Tex>{'x'}</Tex>:</p>
            <Equation number={14}>{'c^{*}(x) = \\mathbb{E}[\\,e \\mid X = x\\,]'}</Equation>
            <p>The Updated Model approximates this from the sign alone. The two can disagree when high and low misses have different sizes. The skewed-noise setting in the simulation shows this happening.</p>
          </div>
        </div>
      </Section>

      <Section
        id="simulation" title="Live simulation"
        intro="This runs the method in your browser on made-up data with one input. It shows how the method behaves, and is separate from the benchmark results below."
      >
        <Simulation />
      </Section>

      <Section
        id="experiment" title="The experiment"
        intro="Ten public datasets, ten random splits of each and five models give 500 results. Every split keeps learning and scoring apart."
      >
        <div className="split-bar reveal">
          <div><strong>50%</strong> Fit</div>
          <div><strong>25%</strong> Calibrate</div>
          <div><strong>25%</strong> Test</div>
        </div>
        <div className="split-steps">
          <div><h3>Fit the baselines</h3><p>Train OLS, Lasso and Ridge. Penalties are chosen from 0.01, 0.1, 1, 10 and 100 by three-fold search on these rows.</p></div>
          <div><h3>Learn the residuals</h3><p>Measure the OLS misses, train the sign classifier, and calculate R.</p></div>
          <div><h3>Score unseen rows</h3><p>Compare all five models on data none of them has used.</p></div>
        </div>
        <h3>How the models are scored</h3>
        <div className="grid-2 metrics">
          <div><Equation number={15}>{'\\text{RMSE} = \\sqrt{\\tfrac{1}{n_t}\\textstyle\\sum_i (y_i - \\hat y_i)^2}'}</Equation><p>Punishes large misses more. Lower is better.</p></div>
          <div><Equation number={16}>{'\\text{MAE} = \\tfrac{1}{n_t}\\textstyle\\sum_i |y_i - \\hat y_i|'}</Equation><p>The average size of a miss. Lower is better.</p></div>
          <div><Equation number={17}>{'R^2 = 1 - \\frac{\\sum_i (y_i - \\hat y_i)^2}{\\sum_i (y_i - \\bar y)^2}'}</Equation><p>Compares the model with always predicting the average. Higher is better. It can be negative and is not an accuracy score.</p></div>
          <div><Equation number={18}>{'\\text{BA} = \\tfrac{1}{2}\\left[\\frac{TP}{TP + FN} + \\frac{TN}{TN + FP}\\right]'}</Equation><p>Balanced accuracy of the sign classifier. Guessing scores 50%.</p></div>
        </div>
        <p>Datasets use different units, so models are compared by percentage reduction in mean RMSE:</p>
        <Equation number={19}>{'\\text{Reduction} = 100\\left(1 - \\frac{\\text{model RMSE}}{\\text{baseline RMSE}}\\right)\\%'}</Equation>
        <h3>Ten public datasets</h3>
        <p>Nine are observations or physical experiments. Energy Efficiency comes from building simulations.</p>
        <SourcesTable />
      </Section>

      <Section
        id="results" title="Better on nine datasets, worse on one"
        intro="The Updated Model improves on all three linear baselines for nine of ten datasets. The Original Model does so only on Concrete, which suggests a full step is usually too large."
      >
        <dl className="stats compact reveal">
          <Stat value={formatPercent(average('Updated', 'OLS'))} label="Updated against OLS" detail="Average RMSE reduction" />
          <Stat value={formatPercent(average('Updated', 'L1'))} label="Updated against Lasso" detail="Average RMSE reduction" />
          <Stat value={formatPercent(average('Updated', 'L2'))} label="Updated against Ridge" detail="Average RMSE reduction" />
          <Stat value={formatPercent(average('Original', 'OLS'))} label="Original against OLS" detail="Error went up on average" />
        </dl>
        <Results />
        <div className="callouts">
          <div><p>Largest gain</p><h3>Concrete, +20.22%</h3><p>Improved on all ten splits.</p></div>
          <div><p>Smallest gain</p><h3>Diamonds, +1.11%</h3><p>So small that it may not matter in practice.</p></div>
          <div className="worse"><p>Failure</p><h3>Appliances Energy, −5.48%</h3><p>Error rose on all ten splits.</p></div>
        </div>
        <h3>Explore each dataset</h3>
        <DatasetExplorer />
        <h3>Every mean RMSE</h3>
        <CompleteTable />
      </Section>

      <Section
        id="validation" title="Limits and checks"
        intro="These are exploratory results. They do not show that the method is new, or that it beats nonlinear models."
      >
        <div className="grid-2">
          <div className="stack">
            <SignChart />
            <div className="panel">
              <h3>Checked: the saved numbers agree</h3>
              <p>All {checks.length} checks on the 500 records passed. They do not repeat the training.</p>
              <ul className="checks">{checks.map((check) => <li key={check}>{check}</li>)}</ul>
            </div>
          </div>
          <div className="stack">
            <div className="panel">
              <h3>Why it can fail</h3>
              <p>On Appliances Energy the classifier found the sign with 68.7% balanced accuracy, yet the Updated Model raised RMSE by 5.48%. Wine Quality had a weaker classifier and still improved slightly.</p>
              <p>The mathematics allows for this: a rule that knows the direction but not the size can overcorrect. Skewed residuals are one possible cause here, but that has not been tested.</p>
            </div>
            <div className="panel">
              <h3>Still open</h3>
              <ul>
                <li><strong>Equal training data.</strong> The baselines learn from about 50% of the rows, while the corrections also use the 25% calibration rows. Part of the gain may come from that extra data.</li>
                <li><strong>Nonlinear models.</strong> Gradient boosting, random forests, splines and direct residual regression still need to be compared.</li>
                <li><strong>Novelty.</strong> Boosting already models residuals in stages, and a focused literature search has not been done.</li>
                <li><strong>Significance.</strong> The ten splits reuse the same rows, so they are not independent studies.</li>
                <li><strong>Time and place.</strong> Several datasets are ordered in time or space, and random splits ignore that.</li>
                <li><strong>Independent retraining.</strong> The original predictions, row numbers and software versions were not saved.</li>
              </ul>
            </div>
            <div className="panel">
              <h3>Proposed next study</h3>
              <ol>
                <li>Fix the datasets, main measure and success threshold before running anything.</li>
                <li>Save dataset versions, row numbers, predictions and probabilities for every split.</li>
                <li>Compare against OLS, Lasso and Ridge fitted on the full 75% of development rows, strong nonlinear models and direct residual regression.</li>
                <li>Split by time, group or location where the data calls for it, and keep a final untouched test set.</li>
                <li>Test a version that learns its own step size and skips the correction when the expected benefit is small.</li>
              </ol>
            </div>
          </div>
        </div>
      </Section>

      <Section id="license" title="Citation and license">
        <CopyCitation />
        <div className="grid-2 plain">
          <div>
            <h3>License</h3>
            <p>
              The research proposal is © 2026 {profile.name} and published under
              the <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0 International</a> license
              (CC BY 4.0): you may share and adapt it if you give credit. The research software is licensed under the MIT License.
              The datasets keep the terms of their own publishers.
            </p>
            <details className="paper-details">
              <summary>Read the MIT License</summary>
              <pre>{license}</pre>
            </details>
            <p>This research was developed with AI assistance, including code, manuscript preparation and checking of the mathematics and results. Those checks are not independent scientific validation.</p>
          </div>
          <div>
            <h3>References</h3>
            <ul className="references">
              <li>Tibshirani, R. (1996). Regression shrinkage and selection via the lasso. <em>Journal of the Royal Statistical Society: Series B</em>, 58, 267–288. <a href="https://doi.org/10.1111/j.2517-6161.1996.tb02080.x">DOI</a></li>
              <li>Hoerl, A. E., and Kennard, R. W. (1970). Ridge regression: biased estimation for nonorthogonal problems. <em>Technometrics</em>, 12, 55–67. <a href="https://doi.org/10.1080/00401706.1970.10488634">DOI</a></li>
              <li>Friedman, J. H. (2001). Greedy function approximation: a gradient boosting machine. <em>Annals of Statistics</em>, 29, 1189–1232. <a href="https://www.jstor.org/stable/2699986">JSTOR</a></li>
            </ul>
          </div>
        </div>
      </Section>
    </article>
  );
}
