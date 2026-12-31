import { useEffect, useId, useRef, useState } from 'react';

// Colours checked for colour-blind separation and 3:1 contrast on white.
// A model keeps its colour in every chart.
export const COLORS = {
  Updated: '#00917f',
  Original: '#e8641f',
  OLS: '#6a4ce2',
  L1: '#6a4ce2',
  L2: '#6a4ce2',
};

// Real minus signs on the axes.
const minus = (value) => String(value).replace('-', '−');

export const linearScale = (d0, d1, r0, r1) => (value) => r0 + ((value - d0) / (d1 - d0)) * (r1 - r0);

function useWidth(ref) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    const measure = () => setWidth(element.clientWidth);
    measure();
    if (!('ResizeObserver' in window)) {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

// Charts draw themselves once, the first time they scroll into view.
function useDrawOnce(ref) {
  const [state, setState] = useState('IntersectionObserver' in window ? 'is-waiting' : '');
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setState('is-drawing');
      timer = window.setTimeout(() => setState(''), 1500);
    }, { threshold: 0.2 });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [ref]);
  return state;
}

/**
 * Responsive SVG with a tooltip. `children` is a function that receives the
 * width in pixels and `tip(data)`; call tip(null) to hide it.
 * Tooltip data: { x, y, title, rows: [{ label, value, color }] }.
 */
export function Plot({ height, label, children }) {
  const ref = useRef(null);
  const width = useWidth(ref);
  const drawing = useDrawOnce(ref);
  const [tip, setTip] = useState(null);

  return (
    <div className={`plot ${drawing}`} ref={ref} style={{ height }} onPointerLeave={() => setTip(null)}>
      {width > 160 && (
        <svg width={width} height={height} role="group" aria-label={label}>
          {children(width, setTip)}
        </svg>
      )}
      {tip && (
        <div
          className="chart-tip"
          style={{
            top: tip.y,
            ...(tip.x > width / 2 ? { right: width - tip.x + 12 } : { left: tip.x + 12 }),
          }}
        >
          <span className="chart-tip-title">{tip.title}</span>
          {tip.rows.map(({ label: name, value, color }) => (
            <span className="chart-tip-row" key={name}>
              <i style={{ background: color ?? 'transparent' }} />
              <strong>{value}</strong> {name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function XAxis({ scale, values, top, bottom, format = minus, title }) {
  const [first, last] = [scale(values[0]), scale(values.at(-1))];
  return (
    <g className="axis" aria-hidden="true">
      {values.map((value) => (
        <g key={value} transform={`translate(${scale(value)} 0)`}>
          <line y1={top} y2={bottom} className={value === 0 ? 'axis-zero' : 'grid'} />
          <text y={bottom + 18} textAnchor="middle">{format(value)}</text>
        </g>
      ))}
      {title && <text x={(first + last) / 2} y={bottom + 38} textAnchor="middle">{title}</text>}
    </g>
  );
}

// The title sits above the axis, reading horizontally.
export function YAxis({ scale, values, left, right, format = minus, title, titleY = 12 }) {
  return (
    <g className="axis" aria-hidden="true">
      {values.map((value) => (
        <g key={value} transform={`translate(0 ${scale(value)})`}>
          <line x1={left} x2={right} className={value === 0 ? 'axis-zero' : 'grid'} />
          <text x={left - 8} dy=".32em" textAnchor="end">{format(value)}</text>
        </g>
      ))}
      {title && <text x={0} y={titleY}>{title}</text>}
    </g>
  );
}

// Horizontal bar with a square baseline end and a rounded data end.
export function Bar({ from, to, y, height, color }) {
  const length = Math.abs(to - from);
  const r = Math.min(4, length, height / 2);
  const s = to >= from ? 1 : -1;
  const d = `M${from} ${y}H${to - s * r}q${s * r} 0 ${s * r} ${r}v${height - 2 * r}q0 ${r} ${-s * r} ${r}H${from}Z`;
  return <path className="bar" d={d} fill={color} style={{ transformOrigin: `${from}px 0` }} />;
}

export const linePath = (points) =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

// Pointer and keyboard handlers that show the same tooltip.
export const tipHandlers = (tip, data) => ({
  onPointerEnter: () => tip(data),
  onPointerLeave: () => tip(null),
  onFocus: () => tip(data),
  onBlur: () => tip(null),
  tabIndex: 0,
  role: 'img',
  'aria-label': `${data.title}: ${data.rows.map(({ label, value }) => `${label} ${value}`).join(', ')}`,
});

export function Legend({ items }) {
  return (
    <ul className="chart-legend">
      {items.map(({ label, color, shape = 'box' }) => (
        <li key={label}><i className={shape} style={{ '--key': color }} />{label}</li>
      ))}
    </ul>
  );
}

export function DataTable({ columns, rows, caption }) {
  return (
    <div className="table-scroll" tabIndex={0} role="group" aria-label={caption}>
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>
          {rows.map(([head, ...cells]) => (
            <tr key={head}>
              <th scope="row">{head}</th>
              {cells.map((cell, i) => <td key={columns[i + 1]}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ChartCard({ title, subtitle, legend, table, children }) {
  const id = useId();
  return (
    <figure className="chart-card" aria-labelledby={id}>
      <figcaption>
        <strong id={id}>{title}</strong>
        {subtitle && <span>{subtitle}</span>}
      </figcaption>
      {legend && <Legend items={legend} />}
      {children}
      {table && (
        <details className="chart-table">
          <summary>View as table</summary>
          <DataTable caption={title} {...table} />
        </details>
      )}
    </figure>
  );
}

export function Slider({ label, value, onChange, min, max, step, format = String }) {
  const id = useId();
  return (
    <div className="control">
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{format(value)}</output>
      <input
        id={id} type="range" min={min} max={max} step={step} value={value}
        aria-valuetext={format(value)}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

export function Select({ label, value, onChange, options }) {
  const id = useId();
  return (
    <div className="control">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </div>
  );
}
