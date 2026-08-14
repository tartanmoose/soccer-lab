import { formatTimeMs } from '../utils/units';

type Point = { date: string; avgMs: number; bestMs: number };

export function TrendChart({
  points,
  metric = 'avg',
  height = 180,
  label,
  formatValue = formatTimeMs,
  invertY = true,
  compareLabel,
}: {
  points: Point[];
  metric?: 'avg' | 'best';
  height?: number;
  label?: string;
  formatValue?: (value: number) => string;
  invertY?: boolean;
  compareLabel?: { up: string; down: string; same: string };
}) {
  const width = 320;
  const padding = 24;
  const series = points.map((p) => (metric === 'avg' ? p.avgMs : p.bestMs));

  if (points.length === 0) {
    return <p className="empty">Complete sessions to see your trend.</p>;
  }

  const min = Math.min(...series);
  const max = Math.max(...series);
  const range = Math.max(max - min, 1);

  const coords = series.map((value, index) => {
    const x =
      points.length === 1
        ? width / 2
        : padding + (index * (width - padding * 2)) / (points.length - 1);
    const normalized = invertY ? (max - value) / range : (value - min) / range;
    const y = padding + normalized * (height - padding * 2);
    return { x, y, value };
  });

  const poly = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const latest = series[series.length - 1];
  const first = series[0];
  const delta = latest - first;
  const copy = compareLabel ?? {
    down: 'faster than first recorded',
    up: 'slower than first recorded',
    same: 'Holding steady vs first recorded',
  };

  return (
    <div className="chart-wrap">
      <div className="row-between" style={{ border: 'none', paddingTop: 0 }}>
        <span className="muted">
          {label ?? (metric === 'avg' ? 'Session average' : 'Session best')}
        </span>
        <strong style={{ color: 'var(--volt)' }}>{formatValue(latest)}</strong>
      </div>
      {points.length > 1 && (
        <p className="dim" style={{ marginTop: 0 }}>
          {delta < -0.5
            ? `${formatValue(Math.abs(delta))} ${copy.down}`
            : delta > 0.5
              ? `${formatValue(Math.abs(delta))} ${copy.up}`
              : copy.same}
        </p>
      )}
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          stroke="#c8c2b8"
          strokeWidth={1}
        />
        <line
          x1={padding}
          y1={padding}
          x2={padding}
          y2={height - padding}
          stroke="#c8c2b8"
          strokeWidth={1}
        />
        {coords.length > 1 && (
          <polyline
            points={poly}
            fill="none"
            stroke="#ff5a1f"
            strokeWidth={2}
            strokeLinejoin="miter"
            strokeLinecap="square"
          />
        )}
        {coords.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r={3} fill="#ff5a1f" />
        ))}
      </svg>
      <div className="row-between" style={{ border: 'none', paddingBottom: 0 }}>
        <span className="dim">{new Date(points[0].date).toLocaleDateString()}</span>
        <span className="dim">
          {new Date(points[points.length - 1].date).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}
