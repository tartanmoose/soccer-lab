import { Link, useNavigate } from 'react-router-dom';
import { WorkspaceKindPicker } from '../components/WorkspaceKindPicker';
import { useApp } from '../context/AppContext';
import { deleteAthlete } from '../services/repository';
import { ageFromBirthDate, competitionLevelLabel } from '../utils/age';
import {
  addAthleteLabel,
  athletesEmpty,
  athletesHeading,
  athletesSubtitle,
} from '../utils/workspaceCopy';

export function AthletesPage() {
  const {
    athletes,
    refresh,
    setActiveAthleteId,
    workspaceKind,
    workspaceKindChosen,
    workspaceName,
    setWorkspaceKind,
  } = useApp();
  const navigate = useNavigate();

  return (
    <>
      <h1>{athletesHeading(workspaceKind)}</h1>
      <p className="subtitle">
        {workspaceName ? `${workspaceName} · ` : ''}
        {athletesSubtitle(workspaceKind)}
      </p>

      <Link className="btn btn-primary" to="/athletes/add">
        {addAthleteLabel(workspaceKind)}
      </Link>

      <WorkspaceKindPicker
        value={workspaceKind}
        chosen={workspaceKindChosen}
        onChange={(kind) => setWorkspaceKind(kind)}
        title="Workspace type"
        hint="This changes the heading above and the nav label. You can also change it in Settings."
      />

      {athletes.length === 0 && (
        <div className="card">
          <p className="empty">{athletesEmpty(workspaceKind)}</p>
        </div>
      )}

      {athletes.map((athlete) => (
        <div className="card" key={athlete.id}>
          <strong style={{ fontSize: '1.1rem' }}>{athlete.name}</strong>
          <p className="muted" style={{ margin: '4px 0 12px' }}>
            Age {ageFromBirthDate(athlete.birthDate)} ·{' '}
            {competitionLevelLabel(athlete.competitionLevel)} ·{' '}
            {athlete.preferredUnits === 'metric' ? 'meters' : 'feet'}
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setActiveAthleteId(athlete.id);
              navigate(`/athletes/${athlete.id}`);
            }}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setActiveAthleteId(athlete.id)}
          >
            Set active
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              if (
                confirm(`Remove ${athlete.name} and all their sessions? This cannot be undone.`)
              ) {
                deleteAthlete(athlete.id);
                refresh();
              }
            }}
          >
            Delete
          </button>
        </div>
      ))}
    </>
  );
}
