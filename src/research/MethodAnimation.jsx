import { useEffect, useRef, useState } from 'react';
import { ChartCard, COLORS, linearScale, linePath, Plot, XAxis, YAxis } from './chart-kit.jsx';
import { runExperiment, X_RANGE } from './simulate.js';
import { formatPercent, ticks } from './stats.js';

const TOO_LOW = '#257de0';
const TOO_HIGH = '#dc3c3d';
const result = runExperiment({ scenario: 'curved', noise: 1, size: 240, seed: 7 });
const GRID = Array.from({ length: 121 }, (_, i) => X_RANGE[0] + ((X_RANGE[1] - X_RANGE[0]) * i) / 120);

const STEPS = [
  { name: 'Fit a line', text: 'The baseline draws the best straight line. The data curves, so the line cannot follow it.' },
  { name: 'Find the misses', text: 'Each stick is a residual. Blue means the line was too low, red means too high. They fall in clear groups.' },
  { name: 'Learn the direction', text: 'The classifier learns where each kind of miss happens. It shades the areas where it expects the line to be too low or too high.' },
  { name: 'Correct', text: `The Updated Model bends the prediction toward the expected side. On these test points, RMSE falls from ${result.rmse.OLS.toFixed(2)} to ${result.rmse.Updated.toFixed(2)}, a ${formatPercent(result.gains.Updated, 0).slice(1)} reduction.` },
];

export default function MethodAnimation() {
  const [step, setStep] = useState(0);
  const [bend, setBend] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Plays once by itself, unless the visitor has turned motion off.
  useEffect(() => {
    const still = document.documentElement.classList.contains('motion-off') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!still) setPlaying(true);
  }, []);
  const bendRef = useRef(0);

  // Ease the prediction between the straight line (0) and the corrected curve (1).
  useEffect(() => {
    const target = step === 3 ? 1 : 0;
    const from = bendRef.current;
    const set = (value) => {
      bendRef.current = value;
      setBend(value);
    };
    if (from === target) return;
    if (document.documentElement.classList.contains('motion-off')) {
      set(target);
      return;
    }
    let frame = 0;
    let start;
    const tick = (now) => {
      start ??= now;
      const t = Math.min(1, (now - start) / 1100);
      set(from + (target - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    if (!playing) return;
    if (step === STEPS.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep(step + 1), 2600);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  const predict = (x) => result.predict.OLS(x) + bend * (result.predict.Updated(x) - result.predict.OLS(x));
  const values = [...result.test.map((p) => p.y), ...GRID.flatMap((x) => [result.predict.OLS(x), result.predict.Updated(x)])];
  const [low, high] = [Math.min(...values), Math.max(...values)];

  const bands = [];
  GRID.forEach((x) => {
    const up = result.q(x) >= 0.5;
    if (bands.length) bands.at(-1).to = x;
    if (bands.at(-1)?.up !== up) bands.push({ up, from: x, to: x });
  });

  return (
    <div className="lab method-animation">
      <div className="steps">
        {STEPS.map(({ name }, i) => (
          <button key={name} type="button" aria-pressed={step === i} onClick={() => { setPlaying(false); setStep(i); }}>
            {i + 1}. {name}
          </button>
        ))}
        <button
          className="play" type="button"
          onClick={() => {
            if (!playing && step === STEPS.length - 1) setStep(0);
            setPlaying(!playing);
          }}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
      <p className="lab-note short">{STEPS[step].text}</p>
      <ChartCard
        title="From a straight line to a corrected prediction"
        subtitle="Simulated data"
        legend={[
          { label: 'Prediction', color: step === 3 ? COLORS.Updated : COLORS.OLS, shape: 'line' },
          { label: 'Line too low', color: TOO_LOW },
          { label: 'Line too high', color: TOO_HIGH },
        ]}
      >
        <Plot height={330} label={STEPS[step].text}>
          {(width) => {
            const x = linearScale(...X_RANGE, 40, width - 14);
            const y = linearScale(low, high, 284, 30);
            return (
              <>
                {bands.map(({ up, from, to }) => (
                  <rect key={from} className="fade" x={x(from)} width={x(to) - x(from)} y={30} height={254} fill={up ? TOO_LOW : TOO_HIGH} opacity={step >= 2 ? 0.1 : 0} />
                ))}
                <XAxis scale={x} values={[-3, -2, -1, 0, 1, 2, 3]} top={30} bottom={284} title="Input x" />
                <YAxis scale={y} values={ticks(low, high, 5)} left={40} right={width - 14} title="Output y" />
                {result.test.map((p) => {
                  const color = p.y > result.predict.OLS(p.x) ? TOO_LOW : TOO_HIGH;
                  return (
                    <g key={p.x}>
                      <line className="fade" x1={x(p.x)} x2={x(p.x)} y1={y(p.y)} y2={y(predict(p.x))} stroke={color} strokeWidth="1.5" opacity={step >= 1 ? 0.6 : 0} />
                      <circle className="fade" cx={x(p.x)} cy={y(p.y)} r="4" fill={step >= 1 ? color : '#40534b'} />
                    </g>
                  );
                })}
                <path className="line thick" stroke={step === 3 ? COLORS.Updated : COLORS.OLS} d={linePath(GRID.map((v) => [x(v), y(predict(v))]))} />
              </>
            );
          }}
        </Plot>
      </ChartCard>
    </div>
  );
}
