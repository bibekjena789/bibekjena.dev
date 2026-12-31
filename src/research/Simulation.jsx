import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ChartCard, COLORS, linearScale, linePath, Plot, Select, Slider, XAxis, YAxis } from './chart-kit.jsx';
import { runExperiment, runTrials, SCENARIOS, X_RANGE } from './simulate.js';
import { formatPercent, mean, ticks } from './stats.js';

const TRIALS = 200;
const BIN = 5;
const MODELS = ['Original', 'Updated'];
const TRUTH = '#10231d';

const EXPLAIN = {
  curved: 'The line runs too low at both ends and too high in the middle. The classifier can see that pattern, so both rules usually help when noise is low. Raise the noise and the fixed step starts to overshoot.',
  saturating: 'The curve flattens out, leaving a clear pattern of misses. The weighted step keeps most of its gain as noise grows, while the fixed step loses its own.',
  wave: 'There is structure here, but the classifier only sees x and x². It cannot follow several waves, so q stays near 0.5 and there is little to gain.',
  linear: 'There is nothing left to learn. The Updated Model mostly leaves the baseline alone. The Original Model still moves every point by R, so its error rises by about 40%.',
  skewed: 'Most residuals are small and negative, and a few are large and positive. The classifier finds the more common sign, but the average residual is still zero, so both rules pull predictions the wrong way.',
};

const GRID = Array.from({ length: 181 }, (_, i) => X_RANGE[0] + ((X_RANGE[1] - X_RANGE[0]) * i) / 180);

function FitChart({ result, scenario }) {
  const height = 380;
  const left = 40;
  const { predict, test, q } = result;
  const { truth } = SCENARIOS[scenario];
  const values = [...test.map((p) => p.y), ...GRID.flatMap((x) => [predict.Original(x), predict.Updated(x), truth(x)])];
  const low = Math.min(...values);
  const high = Math.max(...values);
  // Draw the fixed rule as separate pieces so its jumps are not joined by a slope.
  const pieces = [];
  GRID.forEach((x, i) => {
    const up = q(x) >= 0.5;
    if (!i || pieces.at(-1).up !== up) pieces.push({ up, xs: [] });
    pieces.at(-1).xs.push(x);
  });

  return (
    <ChartCard
      title="Predictions on test data (simulated)"
      subtitle="Grey dots are the held-out points used for scoring"
      legend={[
        { label: 'True relationship', color: TRUTH, shape: 'dash' },
        { label: 'OLS baseline', color: COLORS.OLS, shape: 'line' },
        { label: 'Original', color: COLORS.Original, shape: 'line' },
        { label: 'Updated', color: COLORS.Updated, shape: 'line' },
      ]}
      table={{
        columns: ['x', 'True', 'OLS', 'Original', 'Updated', 'q(x)'],
        rows: [-3, -2, -1, 0, 1, 2, 3].map((x) => [
          String(x), ...[truth, predict.OLS, predict.Original, predict.Updated, q].map((fn) => fn(x).toFixed(2)),
        ]),
      }}
    >
      <Plot height={height} label="Simulated test points with the fitted models">
        {(width, tip) => {
          const x = linearScale(...X_RANGE, left, width - 14);
          const y = linearScale(low, high, height - 46, 30);
          const path = (fn, xs = GRID) => linePath(xs.map((v) => [x(v), y(fn(v))]));
          const show = (event) => {
            const box = event.currentTarget.getBoundingClientRect();
            const at = GRID[Math.round(180 * Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)))];
            tip({
              x: x(at), y: 44, title: `x = ${at.toFixed(2)}, q = ${q(at).toFixed(2)}`,
              rows: [
                { label: 'true', value: truth(at).toFixed(2), color: TRUTH },
                ...['OLS', ...MODELS].map((name) => ({ label: name, value: predict[name](at).toFixed(2), color: COLORS[name] })),
              ],
            });
          };
          return (
            <>
              <XAxis scale={x} values={[-3, -2, -1, 0, 1, 2, 3]} top={30} bottom={height - 46} title="Input x" />
              <YAxis scale={y} values={ticks(low, high, 5)} left={left} right={width - 14} title="Output y" />
              {test.map((p) => <circle key={p.x} cx={x(p.x)} cy={y(p.y)} r="2.5" fill="#40534b" opacity=".32" />)}
              <path className="line" stroke={COLORS.OLS} d={path(predict.OLS)} />
              {pieces.map(({ xs }) => <path key={xs[0]} className="line" stroke={COLORS.Original} d={path(predict.Original, xs)} />)}
              <path className="line" stroke={COLORS.Updated} d={path(predict.Updated)} />
              <path className="line reference" stroke={TRUTH} d={path(truth)} />
              <rect x={left} y={30} width={width - 14 - left} height={height - 76} fill="transparent" onPointerMove={show} onPointerDown={show} />
            </>
          );
        }}
      </Plot>
    </ChartCard>
  );
}

function SignChart({ q }) {
  const height = 296;
  const left = 40;
  return (
    <ChartCard
      title="Learned residual sign (simulated)"
      subtitle="Near 0.5 means unsure, so the Updated Model barely moves"
      table={{ columns: ['x', 'q(x)'], rows: [-3, -2, -1, 0, 1, 2, 3].map((x) => [String(x), q(x).toFixed(3)]) }}
    >
      <Plot height={height} label="Estimated probability of a positive residual across x">
        {(width, tip) => {
          const x = linearScale(...X_RANGE, left, width - 14);
          const y = linearScale(0, 1, height - 46, 30);
          const show = (event) => {
            const box = event.currentTarget.getBoundingClientRect();
            const at = GRID[Math.round(180 * Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)))];
            tip({ x: x(at), y: 40, title: `x = ${at.toFixed(2)}`, rows: [{ label: 'chance the baseline is too low', value: q(at).toFixed(2), color: COLORS.Updated }] });
          };
          return (
            <>
              <XAxis scale={x} values={[-3, -2, -1, 0, 1, 2, 3]} top={30} bottom={height - 46} title="Input x" />
              <YAxis scale={y} values={[0, 0.5, 1]} left={left} right={width - 14} title="q(x)" />
              <path className="line" stroke={COLORS.Updated} d={linePath(GRID.map((v) => [x(v), y(q(v))]))} />
              <rect x={left} y={30} width={width - 14 - left} height={height - 76} fill="transparent" onPointerMove={show} onPointerDown={show} />
            </>
          );
        }}
      </Plot>
    </ChartCard>
  );
}

// Everything at or below the floor goes in the first bin, so one bad trial cannot flatten the chart.
const FLOOR = -100;
const binOf = (value) => Math.max(FLOOR, Math.floor(value / BIN) * BIN);

function TrialsChart({ trials, shown }) {
  const rowHeight = 120;
  const height = 2 * rowHeight + 56;
  const count = (list, name) => {
    const bins = new Map();
    list.forEach((trial) => bins.set(binOf(trial[name]), (bins.get(binOf(trial[name])) ?? 0) + 1));
    return bins;
  };
  // The scales come from all trials, so they hold still while the run plays.
  const keys = trials.flatMap((trial) => MODELS.map((name) => binOf(trial[name])));
  const low = Math.min(-10, ...keys);
  const high = Math.max(5, ...keys) + BIN;
  const tallest = Math.max(...MODELS.flatMap((name) => [...count(trials, name).values()]));
  const visible = trials.slice(0, shown);

  return (
    <ChartCard
      title={`Error reduction over OLS in ${shown} of ${TRIALS} simulated trials`}
      subtitle="Each trial draws new data. Right of zero is an improvement"
      table={{
        columns: ['Model', 'Mean reduction', 'Trials improved', 'Worst', 'Best'],
        rows: MODELS.map((name) => {
          const gains = visible.map((trial) => trial[name]);
          return [name, formatPercent(mean(gains), 1), `${gains.filter((g) => g > 0).length} of ${shown}`, formatPercent(Math.min(...gains), 1), formatPercent(Math.max(...gains), 1)];
        }),
      }}
    >
      <Plot height={height} label="Histograms of RMSE reduction over simulated trials">
        {(width, tip) => {
          const x = linearScale(low, high, 10, width - 14);
          return (
            <>
              <XAxis scale={x} values={ticks(low, high, width < 480 ? 4 : 8)} top={10} bottom={height - 46} format={(v) => `${v}%`.replace('-', '−')} title="RMSE reduction against OLS" />
              {MODELS.map((name, row) => {
                const base = 10 + (row + 1) * rowHeight;
                const gains = visible.map((trial) => trial[name]);
                return (
                  <g key={name}>
                    <line className="axis-zero" x1={10} x2={width - 14} y1={base} y2={base} />
                    {[...count(visible, name)].map(([bin, n]) => {
                      const barHeight = (n / tallest) * (rowHeight - 40);
                      const title = bin === FLOOR ? `${FLOOR + BIN}% or worse` : `${bin}% to ${bin + BIN}%`;
                      const data = { x: x(bin + BIN / 2), y: base - 60, title: title.replaceAll('-', '−'), rows: [{ label: `${name} trials`, value: String(n), color: COLORS[name] }] };
                      return (
                        <g key={bin} className="mark" {...tipHandlersFor(tip, data)}>
                          <rect x={x(bin)} y={base - rowHeight + 34} width={x(bin + BIN) - x(bin)} height={rowHeight - 34} fill="transparent" />
                          <rect x={x(bin) + 1} y={base - barHeight} width={Math.max(1, x(bin + BIN) - x(bin) - 2)} height={barHeight} rx="2" className="column" style={{ transformOrigin: `0 ${base}px` }} fill={COLORS[name]} />
                        </g>
                      );
                    })}
                    <text className="chart-label halo" x={10} y={base - rowHeight + 22}>
                      {name}: mean {formatPercent(mean(gains), 1)}, better in {gains.filter((g) => g > 0).length} of {shown}
                    </text>
                  </g>
                );
              })}
            </>
          );
        }}
      </Plot>
    </ChartCard>
  );
}

// Bars here are too many to tab through; the table below the chart carries the summary.
const tipHandlersFor = (tip, data) => ({ onPointerEnter: () => tip(data), onPointerLeave: () => tip(null) });

export default function Simulation() {
  const [scenario, setScenario] = useState('curved');
  const [noise, setNoise] = useState(1.5);
  const [size, setSize] = useState(400);
  const [seed, setSeed] = useState(7);
  const [shown, setShown] = useState(TRIALS);
  const frame = useRef(0);

  const live = useMemo(() => ({ scenario, noise, size, seed }), [scenario, noise, size, seed]);
  const settings = useDeferredValue(live);
  const result = useMemo(() => runExperiment(settings), [settings]);
  const trials = useMemo(() => runTrials(settings, TRIALS), [settings]);

  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);

  // Changing a setting shows the finished run straight away.
  function change(setter) {
    return (value) => {
      window.cancelAnimationFrame(frame.current);
      setShown(TRIALS);
      setter(value);
    };
  }

  function replay() {
    window.cancelAnimationFrame(frame.current);
    setSeed((value) => value + 1);
    if (document.documentElement.classList.contains('motion-off')) {
      setShown(TRIALS);
      return;
    }
    let done = 2;
    const step = () => {
      setShown(done);
      if (done >= TRIALS) return;
      done += 2;
      frame.current = window.requestAnimationFrame(step);
    };
    step();
  }

  return (
    <div className="lab">
      <div className="controls">
        <Select label="Shape of the data" value={scenario} onChange={change(setScenario)} options={Object.entries(SCENARIOS).map(([key, { label }]) => [key, label])} />
        <Slider label="Noise (standard deviation)" value={noise} onChange={change(setNoise)} min={0.5} max={4} step={0.25} format={(v) => v.toFixed(2)} />
        <Slider label="Rows of data" value={size} onChange={change(setSize)} min={100} max={1600} step={100} format={(v) => v.toLocaleString('en-US')} />
        <button className="button primary" type="button" onClick={replay}>Run {TRIALS} new trials</button>
      </div>

      <p className="lab-note" aria-live="polite">{EXPLAIN[settings.scenario]}</p>

      <div className="tiles">
        {['OLS', ...MODELS].map((name) => (
          <div className="tile" key={name}>
            <span><i style={{ background: COLORS[name] }} />{name === 'OLS' ? 'OLS baseline' : name}</span>
            <strong>{result.rmse[name].toFixed(3)}</strong>
            <small>{name === 'OLS' ? `test RMSE · R = ${result.R.toFixed(2)}` : `test RMSE · ${Math.abs(result.gains[name]).toFixed(1)}% ${result.gains[name] >= 0 ? 'lower' : 'higher'}`}</small>
          </div>
        ))}
      </div>

      <FitChart result={result} scenario={settings.scenario} />
      <div className="chart-pair wide">
        <SignChart q={result.q} />
        <TrialsChart trials={trials} shown={shown} />
      </div>
    </div>
  );
}
