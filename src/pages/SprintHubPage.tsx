import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { prescribeSprintSession } from '../modules/sprint/prescriptions';
import { getSprintLoadWarnings } from '../services/loadWarnings';
import { ageBandLabel, ageFromBirthDate } from '../utils/age';
import { formatDistance } from '../utils/units';

export function SprintHubPage() {
  const { activeAthlete } = useApp();
  const navigate = useNavigate();

  const prescription = useMemo(() => {
    if (!activeAthlete) return null;
    return prescribeSprintSession(activeAthlete.birthDate, activeAthlete.competitionLevel);
  }, [activeAthlete]);

  const warnings = useMemo(() => {
    if (!activeAthlete) return [];
    return getSprintLoadWarnings(activeAthlete.id);
  }, [activeAthlete]);

  if (!activeAthlete) {
    return (
      <>
        <h1>Sprint Speed</h1>
        <p className="subtitle">Select or add an athlete first.</p>
        <Link className="btn btn-primary" to="/">
          Go home
        </Link>
      </>
    );
  }

  const age = ageFromBirthDate(activeAthlete.birthDate);

  return (
    <>
      <h1>Sprint Speed</h1>
      <p className="subtitle">
        Plan for {activeAthlete.name} (age {age}
        {prescription ? `, ${ageBandLabel(prescription.ageBand)}` : ''}).
      </p>

      {warnings.map((w) => (
        <div key={w.title} className={`warning ${w.severity}`}>
          <h3>{w.title}</h3>
          <p>{w.message}</p>
        </div>
      ))}

      {prescription && (
        <div className="card">
          <strong style={{ fontSize: '1.1rem' }}>Prescribed session</strong>
          <p className="muted">
            About {prescription.sessionsPerWeek}× per week · {prescription.totalReps} quality
            sprints today
          </p>
          {prescription.blocks.map((block) => (
            <div key={block.label} className="row-between">
              <div>
                <strong style={{ color: 'var(--primary)' }}>{block.label}</strong>
                <div className="muted">
                  {block.reps} × {formatDistance(block.distanceMeters, activeAthlete.preferredUnits)}{' '}
                  · rest {block.restSeconds}s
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
        onClick={() => navigate('/sprint/warmup')}
      >
        Start live prescribed session
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => navigate('/sprint/manual?mode=prescribed')}
      >
        Log prescribed times (manual)
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => navigate('/sprint/manual?mode=custom')}
      >
        Log custom session (any distances)
      </button>
      <button type="button" className="btn btn-ghost" onClick={() => navigate('/progress')}>
        View progress
      </button>
    </>
  );
}
