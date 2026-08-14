import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { stashNewRewards } from '../components/RewardToast';
import { useApp } from '../context/AppContext';
import {
  metersForCompletedShuttles,
  prescribeYoYo,
  secondsForShuttle,
} from '../modules/endurance/yoyo';
import { saveManualSession } from '../services/repository';
import { syncRewardUnlocks } from '../services/rewards';

function beep(freq = 880) {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    osc.type = 'square';
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch {
    /* audio optional */
  }
}

export function EnduranceLivePage() {
  const { activeAthlete } = useApp();
  const navigate = useNavigate();
  const plan = useMemo(() => {
    if (!activeAthlete) return null;
    return prescribeYoYo(activeAthlete.birthDate, activeAthlete.competitionLevel);
  }, [activeAthlete]);

  const [running, setRunning] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [shuttleInStage, setShuttleInStage] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [restLeft, setRestLeft] = useState(0);
  const [tickLeft, setTickLeft] = useState(0);
  const timerRef = useRef<number | null>(null);
  const stageRef = useRef(0);
  const shuttleRef = useRef(0);
  const doneRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  if (!activeAthlete || !plan) {
    return <p className="muted">Select an athlete first.</p>;
  }

  const stage = plan.stages[stageIndex];
  const meters = metersForCompletedShuttles(plan.shuttleMeters, completed);

  function clearTimer() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function startRest() {
    let left = plan!.restSeconds;
    setRestLeft(left);
    timerRef.current = window.setInterval(() => {
      left -= 1;
      setRestLeft(left);
      if (left <= 0) {
        clearTimer();
        startShuttle();
      }
    }, 1000);
  }

  function startShuttle() {
    const current = plan!.stages[stageRef.current];
    if (!current) return;
    const secs = secondsForShuttle(plan!.shuttleMeters, current.kmh);
    beep(760);
    let left = secs;
    setTickLeft(secs);
    setRestLeft(0);
    timerRef.current = window.setInterval(() => {
      left -= 0.1;
      setTickLeft(Math.max(0, left));
      if (left > 0) return;
      clearTimer();
      beep(1100);
      doneRef.current += 1;
      setCompleted(doneRef.current);
      shuttleRef.current += 1;
      if (shuttleRef.current >= current.shuttles) {
        shuttleRef.current = 0;
        stageRef.current += 1;
        setStageIndex(stageRef.current);
        setShuttleInStage(0);
        startRest();
        return;
      }
      setShuttleInStage(shuttleRef.current);
      startShuttle();
    }, 100);
  }

  function startTest() {
    clearTimer();
    stageRef.current = 0;
    shuttleRef.current = 0;
    doneRef.current = 0;
    setStageIndex(0);
    setShuttleInStage(0);
    setCompleted(0);
    setRunning(true);
    startShuttle();
  }

  function finish() {
    const athlete = activeAthlete;
    const p = plan;
    if (!athlete || !p) return;
    clearTimer();
    const metres = metersForCompletedShuttles(p.shuttleMeters, doneRef.current);
    const last = p.stages[Math.max(0, stageRef.current)] ?? p.stages[0];
    saveManualSession({
      athleteId: athlete.id,
      startedAt: new Date().toISOString(),
      notes: `Yo-Yo shuttle · ${doneRef.current} shuttles · ${last.kmh} km/h`,
      moduleId: 'endurance',
      reps: [
        {
          distanceMeters: metres,
          timeMs: Math.max(1, doneRef.current) * 1000,
          blockLabel: `Yo-Yo · ${metres} m`,
        },
      ],
    });
    stashNewRewards(syncRewardUnlocks(athlete.id));
    navigate('/progress');
  }

  return (
    <>
      <h1>Guided shuttle</h1>
      <p className="subtitle">
        {plan.shuttleMeters} m cones. Reach the line by the beep. Two shuttles, then 10 s rest.
      </p>

      <div className="card" style={{ textAlign: 'center' }}>
        <div className="label">Metres so far</div>
        <div className="distance-hero">{meters} m</div>
        {stage && (
          <p className="muted">
            Level {stage.level} · {stage.kmh} km/h · shuttle {shuttleInStage + 1}/{stage.shuttles}
          </p>
        )}
        {running && restLeft > 0 && <div className="rest-hero">Rest {restLeft}s</div>}
        {running && restLeft === 0 && <p className="muted">Arrive in {tickLeft.toFixed(1)}s</p>}
      </div>

      {!running ? (
        <button type="button" className="btn btn-primary btn-large" onClick={startTest}>
          Start beeps
        </button>
      ) : (
        <button type="button" className="btn btn-primary btn-large" onClick={finish}>
          I’m out — save {meters} m
        </button>
      )}
      <button type="button" className="btn btn-ghost" onClick={() => navigate('/endurance')}>
        Exit without saving
      </button>
    </>
  );
}
