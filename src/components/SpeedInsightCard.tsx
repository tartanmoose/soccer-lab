import type { SpeedInsight } from '../utils/speed';
import { bandAccentColor } from '../utils/speed';

export function SpeedInsightCard({
  title,
  insight,
  compact,
}: {
  title: string;
  insight: SpeedInsight;
  compact?: boolean;
}) {
  const accent = bandAccentColor(insight.band);
  return (
    <div className="card speed-card" style={{ borderLeftColor: accent }}>
      <div className="label">{title}</div>
      <div className="speed-value" style={{ color: accent }}>
        {insight.kph.toFixed(1)} kph
        <span> · {insight.mph.toFixed(1)} mph</span>
      </div>
      <strong>{insight.rankLabel}</strong>
      {!compact && (
        <>
          <p className="muted" style={{ marginTop: 8 }}>
            {insight.encouragement}
          </p>
          <p className="dim">{insight.disclaimer}</p>
        </>
      )}
    </div>
  );
}
