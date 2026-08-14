import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Five05Animation } from '../components/Five05Animation';
import { prescribe505 } from '../modules/agility/five05';
import { flattenPrescriptionReps } from '../modules/sprint/prescriptions';
import { ageBandLabel, ageFromBirthDate } from '../utils/age';

export function AgilityHubPage() {
  const { activeAthlete } = useApp();
  const navigate = useNavigate();

  const prescription = useMemo(() => {
    if (!activeAthlete) return null;
    return prescribe505(activeAthlete.birthDate, activeAthlete.competitionLevel);
  }, [activeAthlete]);

  if (!activeAthlete) {
    return (
      <>
        <h1>Agility / COD</h1>
        <p className="subtitle">Select an athlete first.</p>
        <Link className="btn btn-primary" to="/">
          Home
        </Link>
      </>
    );
  }

  const age = ageFromBirthDate(activeAthlete.birthDate);
  const total = prescription ? flattenPrescriptionReps(prescription).length : 0;

  return (
    <>
      <h1>5-0-5 turn</h1>
      <p className="subtitle">
        {activeAthlete.name} (age {age}
        {prescription ? `, ${ageBandLabel(prescription.ageBand)}` : ''}). One drill: accelerate,
        plant, turn 180°, re-accelerate. Test both legs.
      </p>

      <div className="card">
        <div className="label">Why this one</div>
        <p className="muted">
          Sports science uses the 5-0-5 as the standard change-of-direction speed test. It matches
          soccer (press, recover, turn) better than long obstacle courses, needs three cones, and
          times on a phone the same way as a sprint.
        </p>
      </div>

      <div className="card">
        <Five05Animation />
      </div>

      <div className="card">
        <div className="label">Set-up · 15 m line</div>
        <div className="setup-track" aria-hidden>
          <span>A start</span>
          <span>10 m</span>
          <span>B time</span>
          <span>5 m</span>
          <span>C turn</span>
        </div>
        <ol className="muted" style={{ paddingLeft: 18, margin: '8px 0 0' }}>
          <li>Place cones at 0 m (A), 10 m (B), and 15 m (C).</li>
          <li>Start at A. Sprint toward C (this run-in is not timed).</li>
          <li>Tap START as they pass B. They turn at C, sprint back.</li>
          <li>Tap STOP as they pass B again. That time is the 5-0-5.</li>
          <li>
            Left turn = plant the right foot on the line. Right turn = plant the left foot. Do both.
          </li>
        </ol>
      </div>

      {prescription && (
        <div className="card">
          <strong>Today’s plan</strong>
          <p className="muted">
            {prescription.sessionsPerWeek}× per week · {total} quality turns
          </p>
          {prescription.blocks.map((block) => (
            <div key={block.label} className="row-between">
              <div>
                <strong>{block.label}</strong>
                <div className="dim">
                  {block.reps} reps · rest {block.restSeconds}s
                </div>
              </div>
            </div>
          ))}
          {prescription.notes.map((note) => (
            <p key={note} className="dim" style={{ margin: '4px 0' }}>
              • {note}
            </p>
          ))}
        </div>
      )}

      <button
        type="button"
        className="btn btn-primary btn-large"
        onClick={() => navigate('/agility/live')}
      >
        Start live 5-0-5
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => navigate('/agility/manual')}
      >
        Log times manually
      </button>
      <button type="button" className="btn btn-ghost" onClick={() => navigate('/progress')}>
        View progress
      </button>
    </>
  );
}
