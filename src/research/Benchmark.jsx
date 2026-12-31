import { useState } from 'react';
import data from '../data/residual-correction.json';
import { Bar, ChartCard, COLORS, DataTable, linearScale, Plot, Select, tipHandlers, XAxis } from './chart-kit.jsx';
import { formatMetric, formatPercent, gain, LINEAR, mean, meanGain, sd, splitGains, splitWins, ticks } from './stats.js';
import { Equation } from './Tex.jsx';

const { datasets } = data;
const BASELINES = [['OLS', 'OLS (no penalty)'], ['L1', 'Lasso (L1)'], ['L2', 'Ridge (L2)']];
const MODEL_NAMES = { Original: 'Original', Updated: 'Updated', OLS: 'OLS', L1: 'Lasso (L1)', L2: 'Ridge (L2)' };
const LEFT = 118;
const percentTick = (value) => `${value}%`.replace('-', '−');

// One fixed order for every chart, so rows do not jump when the baseline changes.
const ranked = [...datasets].sort((a, b) => meanGain(b, 'Updated', 'OLS') - meanGain(a, 'Updated', 'OLS'));

function GainChart({ baseline }) {
  const row = 40;
  const height = ranked.length * row + 56;
  return (
    <ChartCard
      title={`Mean RMSE reduction against ${MODEL_NAMES[baseline]}`}
      subtitle="Right of zero is better than the baseline; left is worse"
      legend={['Updated', 'Original'].map((label) => ({ label, color: COLORS[label] }))}
      table={{
        columns: ['Dataset', 'Original', 'Updated', 'Splits won by Updated'],
        rows: ranked.map((d) => [d.name, formatPercent(meanGain(d, 'Original', baseline)), formatPercent(meanGain(d, 'Updated', baseline)), `${splitWins(d, 'Updated', [baseline])} of 10`]),
      }}
    >
      <Plot height={height} label="RMSE reduction by dataset">
        {(width, tip) => {
          const x = linearScale(-30, width < 480 ? 38 : 26, LEFT, width - 14);
          return (
            <>
              <XAxis scale={x} values={width < 480 ? [-20, 0, 20] : [-30, -20, -10, 0, 10, 20]} top={4} bottom={height - 46} format={percentTick} title="RMSE reduction" />
              {ranked.map((d, i) => {
                const y = 4 + i * row;
                const updated = meanGain(d, 'Updated', baseline);
                const original = meanGain(d, 'Original', baseline);
                const tipData = {
                  x: x(0), y: y + row / 2, title: d.name,
                  rows: [
                    { label: 'Updated', value: formatPercent(updated), color: COLORS.Updated },
                    { label: 'Original', value: formatPercent(original), color: COLORS.Original },
                  ],
                };
                return (
                  <g key={d.id} className="mark" {...tipHandlers(tip, tipData)}>
                    <rect className="row-hit" x={0} y={y} width={width} height={row} />
                    <text className="chart-label" x={LEFT - 10} y={y + row / 2} dy=".32em" textAnchor="end">{d.name}</text>
                    <Bar from={x(0)} to={x(updated)} y={y + 6} height={13} color={COLORS.Updated} />
                    <Bar from={x(0)} to={x(original)} y={y + 21} height={13} color={COLORS.Original} />
                    <text
                      className="chart-value" y={y + 13} dy=".32em"
                      x={x(updated) + (updated >= 0 ? 6 : -6)} textAnchor={updated >= 0 ? 'start' : 'end'}
                    >
                      {formatPercent(updated, 1)}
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

function SplitChart({ baseline }) {
  const row = 43;
  const height = ranked.length * row + 56;
  return (
    <ChartCard
      title={`Updated Model against ${MODEL_NAMES[baseline]}, split by split`}
      subtitle="Each dot is one of ten random splits; the bar marks their average"
      table={{
        columns: ['Dataset', 'Worst split', 'Average', 'Best split', 'Splits won'],
        rows: ranked.map((d) => {
          const gains = splitGains(d, 'Updated', baseline);
          return [d.name, formatPercent(Math.min(...gains)), formatPercent(mean(gains)), formatPercent(Math.max(...gains)), `${splitWins(d, 'Updated', [baseline])} of 10`];
        }),
      }}
    >
      <Plot height={height} label="RMSE reduction in every split">
        {(width, tip) => {
          const all = ranked.flatMap((d) => splitGains(d, 'Updated', baseline));
          const [low, high] = [Math.min(-8, ...all) - 1, Math.max(25, ...all) + 1];
          const x = linearScale(low, high, LEFT, width - 14);
          return (
            <>
              <XAxis scale={x} values={ticks(low, high, width < 480 ? 3 : 7)} top={4} bottom={height - 46} format={percentTick} title="RMSE reduction" />
              {ranked.map((d, i) => {
                const y = 4 + i * row + row / 2;
                const gains = splitGains(d, 'Updated', baseline);
                const average = mean(gains);
                const tipData = {
                  x: x(average), y, title: d.name,
                  rows: [
                    { label: 'average', value: formatPercent(average) },
                    { label: 'worst split', value: formatPercent(Math.min(...gains)) },
                    { label: 'best split', value: formatPercent(Math.max(...gains)) },
                    { label: 'splits won', value: `${splitWins(d, 'Updated', [baseline])} of 10` },
                  ],
                };
                return (
                  <g key={d.id} className="mark" {...tipHandlers(tip, tipData)}>
                    <rect className="row-hit" x={0} y={y - row / 2} width={width} height={row} />
                    <text className="chart-label" x={LEFT - 10} y={y} dy=".32em" textAnchor="end">{d.name}</text>
                    {gains.map((value, seed) => <circle key={seed} className="dot thin" cx={x(value)} cy={y} r="4.5" fill={COLORS.Updated} opacity=".75" />)}
                    <line className="mean-tick" x1={x(average)} x2={x(average)} y1={y - 10} y2={y + 10} />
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

export function Results() {
  const [baseline, setBaseline] = useState('OLS');
  return (
    <div className="lab">
      <div className="controls single">
        <Select label="Compare against" value={baseline} onChange={setBaseline} options={BASELINES} />
      </div>
      <div className="chart-pair wide">
        <GainChart baseline={baseline} />
        <SplitChart baseline={baseline} />
      </div>
    </div>
  );
}

const METRICS = {
  RMSE: { label: 'RMSE', note: 'Lower is better' },
  MAE: { label: 'MAE', note: 'Lower is better' },
  R2: { label: 'R²', note: 'Higher is better' },
};

export function DatasetExplorer() {
  const [id, setId] = useState('Concrete');
  const [metric, setMetric] = useState('RMSE');
  const dataset = datasets.find((d) => d.id === id);
  const names = ['Updated', 'Original', ...LINEAR];
  const stats = names.map((name) => {
    const values = dataset.models[name][metric];
    return { name, mean: mean(values), sd: sd(values) };
  });
  const row = 42;
  const height = names.length * row + 56;
  const low = Math.min(0, ...stats.map((s) => s.mean - s.sd));
  const high = Math.max(...stats.map((s) => s.mean + s.sd));
  const updated = mean(dataset.models.Updated.RMSE);
  const ols = mean(dataset.models.OLS.RMSE);
  const compact = (value) => (high >= 10000 ? `${value / 1000}K` : value.toLocaleString('en-US')).replace('-', '−');
  const accuracy = mean(dataset.signAccuracy);

  return (
    <div className="lab">
      <div className="controls pair">
        <Select label="Dataset" value={id} onChange={setId} options={datasets.map((d) => [d.id, d.name])} />
        <Select label="Measure" value={metric} onChange={setMetric} options={Object.entries(METRICS).map(([key, { label }]) => [key, label])} />
      </div>

      <ChartCard
        title={`${dataset.name}: mean ${METRICS[metric].label} on test data`}
        subtitle={`${METRICS[metric].note}. Whiskers show one standard deviation over ten splits`}
        legend={[
          { label: 'Updated', color: COLORS.Updated },
          { label: 'Original', color: COLORS.Original },
          { label: 'Linear baselines', color: COLORS.OLS },
        ]}
        table={{
          columns: ['Model', `Mean ${METRICS[metric].label}`, 'Standard deviation'],
          rows: stats.map((s) => [MODEL_NAMES[s.name], formatMetric(s.mean), formatMetric(s.sd)]),
        }}
      >
        <Plot height={height} label={`${METRICS[metric].label} for five models on ${dataset.name}`}>
          {(width, tip) => {
            const left = 84;
            const x = linearScale(low, high, left, width - 72);
            return (
              <>
                <XAxis scale={x} values={ticks(low, high, width < 480 ? 3 : 5)} top={4} bottom={height - 46} format={compact} title={METRICS[metric].label} />
                {stats.map((s, i) => {
                  const y = 4 + i * row;
                  const middle = y + row / 2;
                  const tipData = {
                    x: x(s.mean / 2), y: middle, title: MODEL_NAMES[s.name],
                    rows: [
                      { label: 'mean', value: formatMetric(s.mean), color: COLORS[s.name] },
                      { label: 'standard deviation', value: formatMetric(s.sd) },
                    ],
                  };
                  return (
                    <g key={s.name} className="mark" {...tipHandlers(tip, tipData)}>
                      <rect className="row-hit" x={0} y={y} width={width} height={row} />
                      <text className="chart-label" x={left - 10} y={middle} dy=".32em" textAnchor="end">{MODEL_NAMES[s.name]}</text>
                      <Bar from={x(0)} to={x(s.mean)} y={middle - 9} height={18} color={COLORS[s.name]} />
                      <path className="whisker" d={`M${x(s.mean - s.sd)} ${middle}H${x(s.mean + s.sd)}M${x(s.mean - s.sd)} ${middle - 5}v10M${x(s.mean + s.sd)} ${middle - 5}v10`} />
                      <text className="chart-value" x={x(Math.max(0, s.mean + s.sd)) + 8} y={middle} dy=".32em">{formatMetric(s.mean)}</text>
                    </g>
                  );
                })}
              </>
            );
          }}
        </Plot>
      </ChartCard>

      <div className="worked">
        <p>
          <strong>Worked result for {dataset.name}.</strong> {dataset.rows.toLocaleString('en-US')} rows, predicting {ABOUT[dataset.id][0].toLowerCase()}.
          The classifier found the residual sign with {(100 * accuracy).toFixed(1)}% balanced accuracy, where 50% is guessing.
        </p>
        <Equation>{`\\text{Reduction vs OLS} = 100\\left(1 - \\frac{${updated.toFixed(3)}}{${ols.toFixed(3)}}\\right) \\approx \\mathbf{${gain(updated, ols).toFixed(2)}\\%}`}</Equation>
        <p>The Updated Model beat all three linear baselines on {splitWins(dataset, 'Updated', LINEAR)} of 10 splits.</p>
      </div>
    </div>
  );
}

export function SignChart() {
  const height = 340;
  const left = 46;
  const points = ranked.map((d) => ({ d, ba: 100 * mean(d.signAccuracy), gain: meanGain(d, 'Updated', 'OLS') }));
  // Name only the points the text discusses.
  const labelled = { Concrete: 'end', Appliances_Energy: 'start', Wine_Quality: 'start' };

  return (
    <ChartCard
      title="Guessing the sign well is not enough"
      subtitle="Each dot is one dataset, using the Updated Model"
      table={{
        columns: ['Dataset', 'Sign balanced accuracy', 'RMSE reduction vs OLS'],
        rows: points.map((p) => [p.d.name, `${p.ba.toFixed(1)}%`, formatPercent(p.gain)]),
      }}
    >
      <Plot height={height} label="Sign accuracy against RMSE reduction">
        {(width, tip) => {
          const x = linearScale(55, 80, left, width - 14);
          const y = linearScale(-8, 24, height - 46, 30);
          return (
            <>
              <XAxis scale={x} values={[55, 60, 65, 70, 75, 80]} top={30} bottom={height - 46} format={percentTick} title="Residual-sign balanced accuracy (50% is guessing)" />
              <g className="axis" aria-hidden="true">
                {[-5, 0, 5, 10, 15, 20].map((v) => (
                  <g key={v}>
                    <line x1={left} x2={width - 14} y1={y(v)} y2={y(v)} className={v === 0 ? 'axis-zero' : 'grid'} />
                    <text x={left - 8} y={y(v)} dy=".32em" textAnchor="end">{percentTick(v)}</text>
                  </g>
                ))}
                <text x={0} y={12}>RMSE reduction against OLS</text>
              </g>
              {points.map((p) => (
                <g
                  key={p.d.id} className="mark"
                  {...tipHandlers(tip, {
                    x: x(p.ba), y: y(p.gain), title: p.d.name,
                    rows: [{ label: 'sign accuracy', value: `${p.ba.toFixed(1)}%` }, { label: 'RMSE reduction', value: formatPercent(p.gain) }],
                  })}
                >
                  <circle cx={x(p.ba)} cy={y(p.gain)} r="13" fill="transparent" />
                  <circle className="dot" cx={x(p.ba)} cy={y(p.gain)} r="6" fill={COLORS.Updated} />
                  {labelled[p.d.id] && (
                    <text className="chart-label halo" x={x(p.ba) + (labelled[p.d.id] === 'end' ? -12 : 12)} y={y(p.gain)} dy=".32em" textAnchor={labelled[p.d.id]}>{p.d.name}</text>
                  )}
                </g>
              ))}
            </>
          );
        }}
      </Plot>
    </ChartCard>
  );
}

export function CompleteTable() {
  const names = [...LINEAR, 'Original', 'Updated'];
  return (
    <div className="complete-table">
      <DataTable
        caption="Mean test RMSE for every dataset and model"
        columns={['Dataset', ...names.map((name) => MODEL_NAMES[name]), 'Updated vs OLS']}
        rows={ranked.map((d) => [d.name, ...names.map((name) => formatMetric(mean(d.models[name].RMSE))), formatPercent(meanGain(d, 'Updated', 'OLS'))])}
      />
    </div>
  );
}

// Plain descriptions of the target columns, which have short codes in the source files.
const ABOUT = {
  Diamonds: ['Price', 'Observed prices'],
  Texas_Housing: ['Median sale price', 'City and month records; rows without a price removed'],
  California_Housing: ['Median house value', 'Nearby areas may be alike'],
  Concrete: ['Compressive strength', 'Laboratory tests'],
  Airfoil: ['Scaled sound pressure level', 'Wind-tunnel tests'],
  Power_Plant: ['Electrical energy output', 'Measured over several years'],
  Bike_Sharing: ['Hourly rental count', 'Ordered in time; not a forecasting test'],
  Energy_Efficiency: ['Heating load', 'Building simulations, not measurements'],
  Appliances_Energy: ['Appliance energy use', 'Household sensors, ordered in time'],
  Wine_Quality: ['Quality rating', 'Ratings treated as numbers'],
};

export function SourcesTable() {
  return (
    <DataTable
      caption="Datasets used in the benchmark"
      columns={['Dataset', 'Rows', 'Predicts', 'Source', 'Note']}
      rows={datasets.map((d) => [d.name, d.rows.toLocaleString('en-US'), ABOUT[d.id][0], <a href={d.url}>{d.source}</a>, ABOUT[d.id][1]])}
    />
  );
}
