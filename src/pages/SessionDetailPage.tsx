import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SpeedInsightCard } from '../components/SpeedInsightCard';
import { useApp } from '../context/AppContext';
import {
  countActiveReps,
  deleteSession,
  deleteSprintRep,
  getSession,
  listRepsForSession,
} from '../services/repository';
import { ageFromBirthDate } from '../utils/age';
import {
  getSessionSpeedInsight,
  getSpeedInsight,
  mpsToKph,
  mpsToMph,
} from '../utils/speed';
import { formatDistance, formatTimeMs, msToSpeedMps } from '../utils/units';

export function SessionDetailPage() {
  const { sessionId } = useParams();
  const { activeAthlete, refresh } = useApp();
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);

  const session = useMemo(() => {
    void version;
    return sessionId ? getSession(sessionId) : null;
  }, [sessionId, version]);

  const reps = useMemo(() => {
    void version;
    return sessionId ? listRepsForSession(sessionId) : [];
  }, [sessionId, version]);

  if (!activeAthlete) {
    return <p className="muted">Select an athlete first.</p>;
  }

  if (!session) {
    return (
      <>
        <h1>Session</h1>
        <p className="muted">This session was deleted.</p>
        <Link className="btn btn-primary" to="/progress">
          Back to progress
        </Link>
      </>
    );
  }

  const age = ageFromBirthDate(activeAthlete.birthDate);
  const avgTime = reps.length ? reps.reduce((s, r) => s + r.timeMs, 0) / reps.length : 0;
  const bestTime = reps.length ? Math.min(...reps.map((r) => r.timeMs)) : 0;
  const { avg, best } = getSessionSpeedInsight(reps, age);

  const distanceBreakdown = (() => {
    const counts = new Map<number, number>();
    for (const r of reps) counts.set(r.distanceMeters, (counts.get(r.distanceMeters) ?? 0) + 1);
    return Array.from(counts.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([m, n]) => `${n} × ${formatDistance(m, activeAthlete.preferredUnits)}`);
  })();

  return (
    <>
      <h1>Session</h1>
      <p className="subtitle">{new Date(session.startedAt).toLocaleString()}</p>

      <div className="card">
        <p className="muted">
          Source: {session.source === 'live' ? 'Live timer' : 'Manual entry'}
          {session.prescriptionJson ? ' · prescribed plan' : ' · custom session'}
        </p>
        <p className="muted">Warm-up: {session.warmupCompleted ? 'Completed' : 'Not marked'}</p>
        {session.notes ? <p className="muted">Notes: {session.notes}</p> : null}
        <p className="muted">Reps: {reps.length}</p>
        {distanceBreakdown.length > 0 && (
          <p className="muted">Distances: {distanceBreakdown.join(', ')}</p>
        )}
        {reps.length > 0 && (
          <>
            <p className="muted">Average time: {formatTimeMs(avgTime)}</p>
            <p className="muted">Best time: {formatTimeMs(bestTime)}</p>
          </>
        )}
      </div>

      {avg && <SpeedInsightCard title="Session average speed" insight={avg} />}
      {best && <SpeedInsightCard title="Best sprint speed" insight={best} />}

      <div className="card">
        <strong>Reps</strong>
        <p className="dim">Delete any mistimed sprint.</p>
        {reps.map((rep, i) => {
          const mps = msToSpeedMps(rep.distanceMeters, rep.timeMs);
          const insight = getSpeedInsight(rep.distanceMeters, rep.timeMs, age);
          return (
            <div key={rep.id} className="row-between">
              <div>
                <strong>
                  #{i + 1} · {formatDistance(rep.distanceMeters, activeAthlete.preferredUnits)}
                </strong>
                {rep.blockLabel ? <div className="dim">{rep.blockLabel}</div> : null}
                <div style={{ color: 'var(--primary)', fontWeight: 800 }}>
                  {formatTimeMs(rep.timeMs)}
                </div>
                <div className="pb-speed">
                  {mpsToKph(mps).toFixed(1)} kph · {mpsToMph(mps).toFixed(1)} mph
                </div>
                {insight ? <div className="dim">{insight.rankLabel}</div> : null}
              </div>
              <button
                type="button"
                className="list-action"
                onClick={() => {
                  if (!confirm(`Delete rep #${i + 1}?`)) return;
                  deleteSprintRep(rep.id);
                  if (countActiveReps(session.id) === 0) {
                    deleteSession(session.id);
                    alert('Session removed (no sprints left).');
                    navigate('/progress');
                    return;
                  }
                  setVersion((v) => v + 1);
                  refresh();
                }}
              >
                Delete
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className="btn btn-danger"
        onClick={() => {
          if (!confirm('Delete entire session?')) return;
          deleteSession(session.id);
          navigate('/progress');
        }}
      >
        Delete entire session
      </button>
      <Link className="btn btn-secondary" to="/progress">
        Back to progress
      </Link>
    </>
  );
}
