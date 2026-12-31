import { useState } from 'react';
import { ChartCard, COLORS, linearScale, linePath, Plot, Slider, XAxis, YAxis } from './chart-kit.jsx';
import { correctOriginal, correctUpdated } from './simulate.js';
import { formatSigned, ticks } from './stats.js';
import { Equation } from './Tex.jsx';

const MODELS = ['Original', 'Updated'];
const LEGEND = [
  { label: 'Original (fixed step)', color: COLORS.Original, shape: 'line' },
  { label: 'Updated (weighted step)', color: COLORS.Updated, shape: 'line' },
];

function CorrectionChart({ q }) {
  const height = 270;
  const left = 40;
  return (
    <ChartCard
      title="How far each rule moves the prediction"
      subtitle="The dots mark your current q"
      legend={LEGEND}
      table={{
        columns: ['q(x)', 'Original, in units of R', 'Updated, in units of R'],
        rows: [0, 0.25, 0.49, 0.5, 0.75, 1].map((p) => [
          p.toFixed(2), formatSigned(correctOriginal(0, 1, p), 0), formatSigned(correctUpdated(0, 1, p)),
        ]),
      }}
    >
      <Plot height={height} label="Correction against residual sign probability">
        {(width, tip) => {
          const x = linearScale(0, 1, left, width - 14);
          const y = linearScale(-1.15, 1.15, height - 46, 24);
          const show = (event) => {
            const box = event.currentTarget.getBoundingClientRect();
            const p = Math.round(100 * Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))) / 100;
            tip({
              x: x(p), y: 60, title: `q = ${p.toFixed(2)}`,
              rows: MODELS.map((name) => ({
                label: name, color: COLORS[name],
                value: `${formatSigned(name === 'Original' ? correctOriginal(0, 1, p) : correctUpdated(0, 1, p))} R`,
              })),
            });
          };
          return (
            <>
              <XAxis scale={x} values={[0, 0.25, 0.5, 0.75, 1]} top={24} bottom={height - 46} title="Probability q(x) that the residual is positive" />
              <YAxis scale={y} values={[-1, -0.5, 0, 0.5, 1]} left={left} right={width - 14} title="Correction ÷ R" />
              <path className="line" stroke={COLORS.Original} d={`M${x(0)} ${y(-1)}H${x(0.5)}`} />
              <path className="line" stroke={COLORS.Original} d={`M${x(0.5)} ${y(1)}H${x(1)}`} />
              <path className="line" stroke={COLORS.Updated} d={linePath([[x(0), y(-1)], [x(1), y(1)]])} />
              <circle className="dot" cx={x(q)} cy={y(correctOriginal(0, 1, q))} r="6" fill={COLORS.Original} />
              <circle className="dot" cx={x(q)} cy={y(correctUpdated(0, 1, q))} r="6" fill={COLORS.Updated} />
              <rect x={x(0)} y={24} width={x(1) - x(0)} height={height - 70} fill="transparent" onPointerMove={show} onPointerDown={show} />
            </>
          );
        }}
      </Plot>
    </ChartCard>
  );
}

function LossChart({ e, R, corrections }) {
  const height = 270;
  const left = 46;
  const limit = Math.max(R * 1.25, 1);
  const change = (c) => c * c - 2 * e * c;
  const curve = Array.from({ length: 81 }, (_, i) => -limit + (2 * limit * i) / 80);
  const low = Math.min(-0.5, ...curve.map(change));
  const high = Math.max(0.5, ...curve.map(change));

  return (
    <ChartCard
      title="Change in squared error for this one point"
      subtitle="Below zero, the correction helped"
      legend={MODELS.map((name) => ({ label: name, color: COLORS[name], shape: 'round' }))}
      table={{
        columns: ['Rule', 'Correction c', 'Change c² − 2ec'],
        rows: MODELS.map((name) => [name, formatSigned(corrections[name]), formatSigned(change(corrections[name]))]),
      }}
    >
      <Plot height={height} label="Change in squared error against correction size">
        {(width, tip) => {
          const x = linearScale(-limit, limit, left, width - 14);
          const y = linearScale(low, high, height - 46, 30);
          const show = (event) => {
            const box = event.currentTarget.getBoundingClientRect();
            const c = -limit + 2 * limit * Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
            tip({ x: x(c), y: 60, title: `Correction c = ${formatSigned(c)}`, rows: [{ label: 'change in squared error', value: formatSigned(change(c)) }] });
          };
          return (
            <>
              <rect className="good-zone" x={left} width={width - 14 - left} y={y(0)} height={Math.max(0, height - 46 - y(0))} />
              <XAxis scale={x} values={ticks(-limit, limit, 4)} top={30} bottom={height - 46} title="Correction c" />
              <YAxis scale={y} values={ticks(low, high, 4)} left={left} right={width - 14} title="Change in squared error" />
              <path className="line" stroke="#40534b" d={linePath(curve.map((c) => [x(c), y(change(c))]))} />
              {MODELS.map((name) => (
                <circle key={name} className="dot" cx={x(corrections[name])} cy={y(change(corrections[name]))} r="6" fill={COLORS[name]} />
              ))}
              <rect x={left} y={30} width={width - 14 - left} height={height - 76} fill="transparent" onPointerMove={show} onPointerDown={show} />
            </>
          );
        }}
      </Plot>
    </ChartCard>
  );
}

export default function RuleExplorer() {
  const [f, setF] = useState(100);
  const [R, setR] = useState(5);
  const [q, setQ] = useState(0.8);
  const [y, setY] = useState(103);

  const original = correctOriginal(f, R, q);
  const updated = correctUpdated(f, R, q);
  const e = y - f;
  const errors = [['OLS', f], ['Original', original], ['Updated', updated]].map(([name, value]) => [name, value, Math.abs(y - value)]);
  const best = Math.min(...errors.map(([, , error]) => error));

  return (
    <div className="lab">
      <div className="controls">
        <Slider label="Baseline prediction f(x)" value={f} onChange={setF} min={80} max={120} step={1} />
        <Slider label="Calibration RMSE R" value={R} onChange={setR} min={1} max={15} step={0.5} format={(v) => v.toFixed(1)} />
        <Slider label="Sign probability q(x)" value={q} onChange={setQ} min={0} max={1} step={0.01} format={(v) => v.toFixed(2)} />
        <Slider label="True value y (unknown in practice)" value={y} onChange={setY} min={80} max={120} step={1} />
      </div>

      <div className="lab-math">
        <Equation>{`f^{O} = ${f} ${q >= 0.5 ? '+' : '-'} ${R} = \\mathbf{${original.toFixed(1)}}`}</Equation>
        <Equation>{`f^{U} = ${f} + ${R}\\,(2 \\times ${q.toFixed(2)} - 1) = \\mathbf{${updated.toFixed(1)}}`}</Equation>
      </div>

      <div className="tiles" aria-live="polite">
        {errors.map(([name, value, error]) => (
          <div className="tile" key={name}>
            <span><i style={{ background: COLORS[name] }} />{name === 'OLS' ? 'Baseline' : name}</span>
            <strong>{value.toFixed(1)}</strong>
            <small>off by {error.toFixed(1)}{Math.abs(error - best) < 1e-9 ? ' · closest' : ''}</small>
          </div>
        ))}
      </div>

      <div className="chart-pair">
        <CorrectionChart q={q} />
        <LossChart e={e} R={R} corrections={{ Original: original - f, Updated: updated - f }} />
      </div>
    </div>
  );
}
