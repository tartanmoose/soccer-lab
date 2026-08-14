import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SpeedInsightCard } from '../components/SpeedInsightCard';
import { TrendChart } from '../components/TrendChart';
import { useApp } from '../context/AppContext';
import { summarizeJuggleLogs } from '../modules/skills/juggling';
import {
  deleteSession,
  getDistanceTrends,
  getPersonalBests,
  getAgilityBests,
  getEnduranceBests,
  listEnduranceSessions,
  listJuggleLogs,
  listSessionsForAthlete,
} from '../services/repository';
import { ageFromBirthDate } from '../utils/age';
import { getSpeedInsight, mpsToKph, mpsToMph } from '../utils/speed';
import { formatDistance, formatTimeMs, msToSpeedMps } from '../utils/units';

export function ProgressPage() {
  const { activeAthlete, refresh } = useApp();
  const [selectedDistance, setSelectedDistance] = useState<number | null>(null);
  const [version, setVersion] = useState(0);

  const data = useMemo(() => {
    void version;
    if (!activeAthlete) return null;
    const sessions = listSessionsForAthlete(activeAthlete.id);
    const pbs = getPersonalBests(activeAthlete.id);
    const distances = pbs.map((p) => p.distanceMeters).sort((a, b) => a - b);
    const distance =
      selectedDistance != null && distances.includes(selectedDistance)
        ? selectedDistance
        : distances[0] ?? null;
    const trends = distance != null ? getDistanceTrends(activeAthlete.id, distance) : [];
    const juggle = summarizeJuggleLogs(listJuggleLogs(activeAthlete.id));
    const agility = getAgilityBests(activeAthlete.id);
    const endurance = getEnduranceBests(activeAthlete.id);
    const enduranceSessions = listEnduranceSessions(activeAthlete.id);
    return {
      sessions,
      pbs,
      distances,
      distance,
      trends,
      juggle,
      agility,
      endurance,
      enduranceSessions,
    };
  }, [activeAthlete, selectedDistance, version]);

  if (!activeAthlete) {
    return (
      <>
        <h1>Progress</h1>
        <p className="subtitle">Select an athlete first.</p>
        <Link className="btn btn-primary" to="/">
          Go home
        </Link>
      </>
    );
  }

  if (!data) return null;

  const age = ageFromBirthDate(activeAthlete.birthDate);
  const activeDistance = data.distance;
  if (activeDistance !== selectedDistance && activeDistance != null && selectedDistance == null) {
    // sync default once
  }

  const pbForChart =
    activeDistance != null
      ? data.pbs.find((p) => p.distanceMeters === activeDistance)
      : undefined;
  const chartInsight = pbForChart
    ? getSpeedInsight(pbForChart.distanceMeters, pbForChart.bestMs, age)
    : null;

  return (
    <>
      <h1>Progress</h1>
      <p className="subtitle">
        {activeAthlete.name} — sprint times and ball-juggling totals on this device.
      </p>

      <div className="section-title" style={{ marginTop: 0 }}>
        Ball juggling
      </div>
      <div className="stat-grid">
        <div className="stat-tile">
          <div className="label">Total balls juggled</div>
          <div className="num">{data.juggle.totalBalls.toLocaleString()}</div>
        </div>
        <div className="stat-tile">
          <div className="label">Best consecutive</div>
          <div className="num">{data.juggle.bestStreak}</div>
        </div>
        <div className="stat-tile">
          <div className="label">Days completed</div>
          <div className="num">{data.juggle.daysCompleted}</div>
        </div>
        <div className="stat-tile">
          <div className="label">Current streak</div>
          <div className="num">{data.juggle.streak}</div>
        </div>
      </div>
      {data.juggle.daily.length > 0 && (
        <div className="card">
          <div className="label">Recent juggle days</div>
          <TrendChart
            points={data.juggle.daily.map((d) => ({
              date: `${d.date}T12:00:00`,
              avgMs: d.balls,
              bestMs: d.balls,
            }))}
            metric="avg"
            invertY={false}
            label="Daily balls juggled"
            formatValue={(n) => n.toLocaleString()}
            compareLabel={{
              up: 'more than first logged day',
              down: 'fewer than first logged day',
              same: 'About the same as first logged day',
            }}
          />
          <p className="dim">
            Chart shows balls logged that day (total touches, or best streak if you did not enter a
            total). Higher is better here.
          </p>
        </div>
      )}

      <div className="section-title">Change of direction · 5-0-5</div>
      {data.agility.length === 0 ? (
        <p className="muted">No 5-0-5 times yet. Run the Agility module to start this chart.</p>
      ) : (
        <div className="stat-grid">
          {data.agility.map((row) => (
            <div key={row.side} className="stat-tile">
              <div className="label">{row.side}</div>
              <div className="num">{formatTimeMs(row.bestMs)}</div>
              <div className="dim">
                {row.repCount} turn{row.repCount === 1 ? '' : 's'} ·{' '}
                {new Date(row.date).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="section-title">Endurance · Yo-Yo</div>
      {data.endurance ? (
        <>
          <div className="stat-grid">
            <div className="stat-tile">
              <div className="label">Best metres</div>
              <div className="num">{data.endurance.bestMeters}</div>
              <div className="dim">{new Date(data.endurance.date).toLocaleDateString()}</div>
            </div>
            <div className="stat-tile">
              <div className="label">Tests logged</div>
              <div className="num">{data.endurance.sessions}</div>
            </div>
          </div>
          {data.enduranceSessions.map((test) => (
            <div key={test.sessionId} className="card">
              <strong>
                {test.meters} m · {new Date(test.startedAt).toLocaleString()}
              </strong>
              {test.notes ? (
                <p className="muted" style={{ margin: '4px 0 8px' }}>
                  {test.notes}
                </p>
              ) : (
                <div style={{ height: 8 }} />
              )}
              <button
                type="button"
                className="btn btn-ghost"
                style={{ marginBottom: 0 }}
                onClick={() => {
                  if (!confirm(`Delete this ${test.meters} m Yo-Yo test?`)) return;
                  deleteSession(test.sessionId);
                  setVersion((v) => v + 1);
                  refresh();
                }}
              >
                Delete this test
              </button>
            </div>
          ))}
        </>
      ) : (
        <p className="muted">No Yo-Yo tests yet. Open Endurance to run the shuttle.</p>
      )}

      <div className="section-title">Sprint times</div>

      <div className="label">Distance filter</div>
      {data.distances.length === 0 ? (
        <p className="muted">No timed distances yet.</p>
      ) : (
        <div className="chip-row">
          {data.distances.map((d) => (
            <button
              key={d}
              type="button"
              className={`chip${(selectedDistance ?? data.distance) === d ? ' selected' : ''}`}
              onClick={() => setSelectedDistance(d)}
            >
              {formatDistance(d, activeAthlete.preferredUnits)}
            </button>
          ))}
        </div>
      )}

      <div className="card">
        {activeDistance != null ? (
          <>
            <p className="muted">
              Chart for {formatDistance(activeDistance, activeAthlete.preferredUnits)}
            </p>
            <TrendChart points={data.trends} metric="avg" />
          </>
        ) : (
          <p className="empty">Complete a session to see charts.</p>
        )}
      </div>
      <div className="card">
        {activeDistance != null ? (
          <TrendChart points={data.trends} metric="best" />
        ) : (
          <p className="empty">No best-time chart yet.</p>
        )}
      </div>

      <div className="card">
        <div className="section-title" style={{ marginTop: 0 }}>
          Personal bests
        </div>
        <p className="dim">Best single rep per distance — average speed in kph & mph.</p>
        {data.pbs.length === 0 && <p className="empty">No PBs yet.</p>}
        {data.pbs.map((pb) => {
          const mps = msToSpeedMps(pb.distanceMeters, pb.bestMs);
          const insight = getSpeedInsight(pb.distanceMeters, pb.bestMs, age);
          return (
            <div key={pb.distanceMeters} className="row-between">
              <div>
                <strong>
                  {formatDistance(pb.distanceMeters, activeAthlete.preferredUnits)}
                </strong>
                <div className="pb-speed">
                  {mpsToKph(mps).toFixed(1)} kph · {mpsToMph(mps).toFixed(1)} mph
                </div>
                <div className="dim">
                  {formatTimeMs(pb.bestMs)} · {pb.repCount} rep{pb.repCount === 1 ? '' : 's'} ·{' '}
                  {new Date(pb.date).toLocaleDateString()}
                </div>
                {insight && (
                  <div style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 12 }}>
                    {insight.rankLabel}
                  </div>
                )}
              </div>
              <strong style={{ color: 'var(--primary)' }}>{formatTimeMs(pb.bestMs)}</strong>
            </div>
          );
        })}
      </div>

      {chartInsight && (
        <SpeedInsightCard
          title={`Age-group guide · PB ${formatDistance(activeDistance!, activeAthlete.preferredUnits)}`}
          insight={chartInsight}
        />
      )}

      <div className="section-title">Sessions</div>
      <p className="dim">Sprint, agility, and endurance sessions. Delete a mistaken test anytime.</p>
      {data.sessions.length === 0 && (
        <div className="card">
          <p className="empty">No sessions yet.</p>
        </div>
      )}
      {data.sessions.map((session) => (
        <div key={session.id} className="card">
          <Link to={`/progress/${session.id}`} style={{ color: 'inherit' }}>
            <strong>{new Date(session.startedAt).toLocaleString()}</strong>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              {session.moduleId === 'endurance'
                ? 'Endurance'
                : session.moduleId === 'agility'
                  ? 'Agility'
                  : 'Sprint'}
              {' · '}
              {session.source === 'live' ? 'Live timer' : 'Manual entry'}
              {session.prescriptionJson ? ' · prescribed' : ' · custom'}
              {session.warmupCompleted ? ' · warm-up ✓' : ''}
              {session.notes ? ` · ${session.notes}` : ''}
            </p>
          </Link>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ marginTop: 8, marginBottom: 0 }}
            onClick={() => {
              if (!confirm('Delete this entire session?')) return;
              deleteSession(session.id);
              setVersion((v) => v + 1);
              refresh();
            }}
          >
            Delete session
          </button>
        </div>
      ))}
    </>
  );
}
