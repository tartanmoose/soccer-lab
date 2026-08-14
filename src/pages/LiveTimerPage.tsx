import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SpeedInsightCard } from '../components/SpeedInsightCard';
import { useApp } from '../context/AppContext';
import {
  flattenPrescriptionReps,
  prescribeSprintSession,
} from '../modules/sprint/prescriptions';
import { stashNewRewards } from '../components/RewardToast';
import {
  addSprintRep,
  completeSession,
  createSession,
  deleteSession,
  deleteSprintRep,
  setWarmupCompleted,
} from '../services/repository';
import { syncRewardUnlocks } from '../services/rewards';
import { ageFromBirthDate } from '../utils/age';
import { formatSpeedBoth, getSessionSpeedInsight } from '../utils/speed';
import { formatDistance, formatTimeMs } from '../utils/units';

type LoggedRep = {
  id: string;
  distanceMeters: number;
  timeMs: number;
  blockLabel: string;
  repIndex: number;
};

export function LiveTimerPage() {
  const { activeAthlete } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const warmup = params.get('warmup') === '1';

  const prescription = useMemo(() => {
    if (!activeAthlete) return null;
    return prescribeSprintSession(activeAthlete.birthDate, activeAthlete.competitionLevel);
  }, [activeAthlete]);

  const planReps = useMemo(
    () => (prescription ? flattenPrescriptionReps(prescription) : []),
    [prescription],
  );

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [restLeft, setRestLeft] = useState(0);
  const [logged, setLogged] = useState<LoggedRep[]>([]);
  const startRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);
  const restRef = useRef<number | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
      if (restRef.current) window.clearInterval(restRef.current);
    };
  }, []);

  if (!activeAthlete || !prescription) {
    return (
      <>
        <p className="muted">No active athlete.</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
          Go home
        </button>
      </>
    );
  }

  const current = planReps[currentIndex];
  const done = currentIndex >= planReps.length;
  const age = ageFromBirthDate(activeAthlete.birthDate);
  const insights = done && logged.length > 0 ? getSessionSpeedInsight(logged, age) : null;

  function ensureSession(): string {
    if (sessionIdRef.current) return sessionIdRef.current;
    if (!activeAthlete || !prescription) {
      throw new Error('No athlete');
    }
    const session = createSession({
      athleteId: activeAthlete.id,
      moduleId: 'sprint',
      source: 'live',
      prescription,
      warmupCompleted: warmup,
    });
    if (warmup) setWarmupCompleted(session.id, true);
    sessionIdRef.current = session.id;
    setSessionId(session.id);
    return session.id;
  }

  function clearTick() {
    if (tickRef.current) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }

  function clearRest() {
    if (restRef.current) {
      window.clearInterval(restRef.current);
      restRef.current = null;
    }
  }

  function startTimer() {
    if (running || done || restLeft > 0) return;
    clearRest();
    setRunning(true);
    startRef.current = Date.now();
    setElapsedMs(0);
    tickRef.current = window.setInterval(() => {
      if (startRef.current != null) setElapsedMs(Date.now() - startRef.current);
    }, 30);
  }

  function stopTimer() {
    if (!running || !current) return;
    const id = ensureSession();
    clearTick();
    const timeMs = startRef.current != null ? Date.now() - startRef.current : elapsedMs;
    setRunning(false);
    startRef.current = null;
    setElapsedMs(timeMs);

    const saved = addSprintRep({
      sessionId: id,
      distanceMeters: current.distanceMeters,
      timeMs,
      repIndex: current.globalIndex,
      blockLabel: current.blockLabel,
    });

    setLogged((prev) => [
      ...prev,
      {
        id: saved.id,
        distanceMeters: current.distanceMeters,
        timeMs,
        blockLabel: current.blockLabel,
        repIndex: current.globalIndex,
      },
    ]);

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);

    if (nextIndex < planReps.length) {
      const rest = current.restSeconds;
      setRestLeft(rest);
      restRef.current = window.setInterval(() => {
        setRestLeft((prev) => {
          if (prev <= 1) {
            clearRest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setElapsedMs(0);
    }
  }

  function undoLastRep() {
    if (running || logged.length === 0) return;
    const last = logged[logged.length - 1];
    if (!confirm(`Undo last sprint (${formatTimeMs(last.timeMs)})?`)) return;
    clearRest();
    setRestLeft(0);
    deleteSprintRep(last.id);
    setLogged((prev) => prev.slice(0, -1));
    setCurrentIndex((idx) => Math.max(0, idx - 1));
    setElapsedMs(0);
    setRunning(false);
    startRef.current = null;
    clearTick();
  }

  function removeLoggedRep(rep: LoggedRep) {
    if (running) return;
    if (!confirm(`Delete ${formatTimeMs(rep.timeMs)}?`)) return;
    deleteSprintRep(rep.id);
    setLogged((prev) => prev.filter((r) => r.id !== rep.id));
  }

  function finishSession() {
    const id = sessionIdRef.current ?? sessionId;
    if (!id) return;
    if (logged.length === 0) {
      alert('Record at least one sprint, or discard the session.');
      return;
    }
    completeSession(id);
    if (activeAthlete) {
      stashNewRewards(syncRewardUnlocks(activeAthlete.id));
    }
    const { best, avg } = getSessionSpeedInsight(logged, age);
    const msg = best
      ? `Best speed: ${best.kph.toFixed(1)} kph · ${best.mph.toFixed(1)} mph\n${best.rankLabel}`
      : avg
        ? `Avg speed: ${avg.kph.toFixed(1)} kph · ${avg.mph.toFixed(1)} mph`
        : 'Saved.';
    alert(`Session saved\n\n${msg}`);
    navigate('/progress');
  }

  function exitSession() {
    const choice = window.prompt(
      'Type SAVE to keep times, DISCARD to delete this session, or cancel.',
      'SAVE',
    );
    if (choice == null) return;
    const v = choice.trim().toUpperCase();
    const id = sessionIdRef.current ?? sessionId;
    if (v === 'DISCARD') {
      if (id) deleteSession(id);
      navigate('/');
      return;
    }
    if (v === 'SAVE') {
      if (id && logged.length > 0) {
        completeSession(id);
        if (activeAthlete) stashNewRewards(syncRewardUnlocks(activeAthlete.id));
      } else if (id) deleteSession(id);
      navigate('/');
    }
  }

  return (
    <>
      <p className="muted" style={{ marginBottom: 0 }}>
        {activeAthlete.name}
      </p>
      <p style={{ fontWeight: 800, marginTop: 4 }}>
        Rep {Math.min(currentIndex + 1, planReps.length)} / {planReps.length}
      </p>

      {!done && current && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="distance-hero">
            {formatDistance(current.distanceMeters, activeAthlete.preferredUnits)}
          </div>
          <p className="muted">{current.blockLabel}</p>
          <div className="timer-display">{formatTimeMs(elapsedMs)}</div>
          {restLeft > 0 ? (
            <div className="rest-hero">Rest {restLeft}s</div>
          ) : (
            <p className="muted">{running ? 'Sprint! Tap STOP at the line.' : 'Tap START when you go.'}</p>
          )}
        </div>
      )}

      {done && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="distance-hero">Session complete</div>
          <p className="muted">{logged.length} sprints recorded.</p>
        </div>
      )}

      {insights?.avg && <SpeedInsightCard title="Session average speed" insight={insights.avg} />}
      {insights?.best && <SpeedInsightCard title="Best sprint speed" insight={insights.best} />}

      {!done && (
        <>
          <button
            type="button"
            className="btn btn-primary btn-large"
            disabled={restLeft > 0}
            onClick={running ? stopTimer : startTimer}
          >
            {running ? 'STOP' : restLeft > 0 ? `Rest ${restLeft}s` : 'START'}
          </button>
          {restLeft > 0 && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                clearRest();
                setRestLeft(0);
              }}
            >
              Skip rest
            </button>
          )}
          {logged.length > 0 && !running && (
            <button type="button" className="btn btn-secondary" onClick={undoLastRep}>
              Undo last sprint
            </button>
          )}
        </>
      )}

      {done && (
        <>
          <button type="button" className="btn btn-primary btn-large" onClick={finishSession}>
            Save session
          </button>
          {logged.length > 0 && (
            <button type="button" className="btn btn-secondary" onClick={undoLastRep}>
              Undo last sprint
            </button>
          )}
        </>
      )}

      <div className="card">
        <strong>Recorded</strong>
        <p className="dim">Tap a time to delete a mistake.</p>
        {logged.length === 0 && <p className="empty">No reps yet.</p>}
        {logged.map((rep, i) => (
          <button
            key={rep.id}
            type="button"
            className="row-between"
            style={{
              width: '100%',
              background: 'none',
              border: 'none',
              borderBottom: '1px solid var(--border)',
              color: 'inherit',
              cursor: 'pointer',
              textAlign: 'left',
            }}
            onClick={() => removeLoggedRep(rep)}
          >
            <span>
              <span className="muted">
                #{i + 1} · {formatDistance(rep.distanceMeters, activeAthlete.preferredUnits)}
              </span>
              <br />
              <span className="pb-speed">{formatSpeedBoth(rep.distanceMeters, rep.timeMs)}</span>
            </span>
            <span style={{ color: 'var(--danger)', fontWeight: 800 }}>
              {formatTimeMs(rep.timeMs)} ✕
            </span>
          </button>
        ))}
      </div>

      <button type="button" className="btn btn-ghost" onClick={exitSession}>
        Exit
      </button>
    </>
  );
}
