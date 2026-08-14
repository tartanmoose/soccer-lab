import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { stashNewRewards } from '../components/RewardToast';
import { useApp } from '../context/AppContext';
import { prescribe505 } from '../modules/agility/five05';
import { flattenPrescriptionReps } from '../modules/sprint/prescriptions';
import {
  addSprintRep,
  completeSession,
  createSession,
  deleteSession,
  deleteSprintRep,
} from '../services/repository';
import { syncRewardUnlocks } from '../services/rewards';
import { formatTimeMs } from '../utils/units';

type LoggedRep = {
  id: string;
  timeMs: number;
  blockLabel: string;
  repIndex: number;
};

export function AgilityLivePage() {
  const { activeAthlete } = useApp();
  const navigate = useNavigate();
  const prescription = useMemo(() => {
    if (!activeAthlete) return null;
    return prescribe505(activeAthlete.birthDate, activeAthlete.competitionLevel);
  }, [activeAthlete]);
  const plan = useMemo(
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
          Home
        </button>
      </>
    );
  }

  const current = plan[currentIndex];
  const done = currentIndex >= plan.length;

  function ensureSession(): string {
    if (sessionIdRef.current) return sessionIdRef.current;
    const session = createSession({
      athleteId: activeAthlete!.id,
      moduleId: 'agility',
      source: 'live',
      prescription,
    });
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
        timeMs,
        blockLabel: current.blockLabel,
        repIndex: current.globalIndex,
      },
    ]);
    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    if (nextIndex < plan.length) {
      setRestLeft(current.restSeconds);
      restRef.current = window.setInterval(() => {
        setRestLeft((prev) => {
          if (prev <= 1) {
            clearRest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  }

  function finish() {
    const id = sessionIdRef.current ?? sessionId;
    if (!id || logged.length === 0) {
      alert('Record at least one turn.');
      return;
    }
    completeSession(id);
    if (activeAthlete) stashNewRewards(syncRewardUnlocks(activeAthlete.id));
    navigate('/progress');
  }

  return (
    <>
      <p className="muted" style={{ marginBottom: 0 }}>
        {activeAthlete.name}
      </p>
      <p style={{ fontWeight: 800, marginTop: 4 }}>
        Turn {Math.min(currentIndex + 1, plan.length)} / {plan.length}
      </p>

      {!done && current && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="distance-hero">{current.blockLabel}</div>
          <p className="muted">START as they pass B · STOP as they pass B coming back</p>
          <div className="timer-display">{formatTimeMs(elapsedMs)}</div>
          {restLeft > 0 ? (
            <div className="rest-hero">Rest {restLeft}s</div>
          ) : (
            <p className="muted">{running ? 'Turning… tap STOP at B.' : 'Ready at cone A.'}</p>
          )}
        </div>
      )}

      {done && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="distance-hero">Session complete</div>
          <p className="muted">{logged.length} turns recorded.</p>
        </div>
      )}

      {!done && (
        <button
          type="button"
          className="btn btn-primary btn-large"
          disabled={restLeft > 0}
          onClick={running ? stopTimer : startTimer}
        >
          {running ? 'STOP' : restLeft > 0 ? `Rest ${restLeft}s` : 'START'}
        </button>
      )}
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
      {done && (
        <button type="button" className="btn btn-primary btn-large" onClick={finish}>
          Save session
        </button>
      )}

      <div className="card">
        <strong>Recorded</strong>
        {logged.map((rep, i) => (
          <div key={rep.id} className="row-between">
            <span>
              #{i + 1} · {rep.blockLabel}
            </span>
            <span>
              <strong>{formatTimeMs(rep.timeMs)}</strong>{' '}
              <button
                type="button"
                className="list-action"
                onClick={() => {
                  deleteSprintRep(rep.id);
                  setLogged((prev) => prev.filter((r) => r.id !== rep.id));
                }}
              >
                Delete
              </button>
            </span>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => {
          const id = sessionIdRef.current ?? sessionId;
          if (id && logged.length === 0) deleteSession(id);
          navigate('/agility');
        }}
      >
        Exit
      </button>
    </>
  );
}
