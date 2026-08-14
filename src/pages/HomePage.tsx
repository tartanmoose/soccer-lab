import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TRAINING_MODULES } from '../modules/registry';
import { evaluateRewards, rewardSummary } from '../services/rewards';
import { ageBandFromAge, ageBandLabel, ageFromBirthDate, competitionLevelLabel } from '../utils/age';
import {
  addAthleteLabel,
  athletesEmpty,
  homeTagline,
  manageAthletesLabel,
} from '../utils/workspaceCopy';

export function HomePage() {
  const { athletes, activeAthlete, setActiveAthleteId, workspaceKind, workspaceName } =
    useApp();
  const navigate = useNavigate();

  return (
    <>
      <h1>Train faster.</h1>
      <p className="subtitle">
        {workspaceName ? `${workspaceName}. ` : ''}
        {homeTagline(workspaceKind)}
      </p>

      <div className="card">
        <div className="label">Active athlete</div>
        {athletes.length === 0 ? (
          <p className="empty">{athletesEmpty(workspaceKind)}</p>
        ) : (
          <div className="chip-row">
            {athletes.map((athlete) => {
              const selected = activeAthlete?.id === athlete.id;
              const age = ageFromBirthDate(athlete.birthDate);
              return (
                <button
                  key={athlete.id}
                  type="button"
                  className={`athlete-chip${selected ? ' selected' : ''}`}
                  onClick={() => setActiveAthleteId(athlete.id)}
                >
                  <strong>{athlete.name}</strong>
                  <span>
                    {age}y · {competitionLevelLabel(athlete.competitionLevel)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        <Link className="btn btn-primary" to="/athletes/add">
          {addAthleteLabel(workspaceKind)}
        </Link>
        <Link className="btn btn-secondary" to="/athletes">
          {manageAthletesLabel(workspaceKind, athletes.length > 0)}
        </Link>
      </div>

      {activeAthlete && (
        <div className="card">
          <div className="label">Today</div>
          <strong
            style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: '1.6rem',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {activeAthlete.name}
          </strong>
          <p className="muted" style={{ margin: '4px 0 12px' }}>
            {ageBandLabel(ageBandFromAge(ageFromBirthDate(activeAthlete.birthDate)))} ·{' '}
            {competitionLevelLabel(activeAthlete.competitionLevel)}
          </p>
          {(() => {
            const summary = rewardSummary(activeAthlete.id);
            const next = evaluateRewards(activeAthlete.id).find((r) => !r.unlocked);
            return (
              <>
                <div className="label">Rewards</div>
                <p className="muted" style={{ margin: '0 0 8px' }}>
                  {summary.unlocked} / {summary.total} unlocked
                  {summary.latest ? ` · latest: ${summary.latest.title}` : ''}
                </p>
                {next && (
                  <p className="dim" style={{ margin: '0 0 12px' }}>
                    Next: {next.title} ({next.progress}/{next.target})
                  </p>
                )}
                <Link className="btn btn-secondary" to="/rewards">
                  Open rewards
                </Link>
              </>
            );
          })()}
        </div>
      )}

      <div className="section-title">Training modules</div>
      {TRAINING_MODULES.map((mod) => (
        <button
          key={mod.id}
          type="button"
          className="module-card"
          disabled={!mod.available || !activeAthlete}
          onClick={() => {
            if (mod.id === 'sprint') navigate('/sprint');
            if (mod.id === 'agility') navigate('/agility');
            if (mod.id === 'endurance') navigate('/endurance');
            if (mod.id === 'skills') navigate('/skills');
          }}
        >
          <span className="icon">{mod.icon}</span>
          <span>
            <strong>
              {mod.name}
              {!mod.available ? ' · coming later' : ''}
            </strong>
            <span>{mod.description}</span>
          </span>
        </button>
      ))}

      <button
        type="button"
        className="btn btn-secondary"
        disabled={!activeAthlete}
        onClick={() => navigate('/progress')}
      >
        View progress charts
      </button>
    </>
  );
}
