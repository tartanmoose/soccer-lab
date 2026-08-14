import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { createAthlete, getAthlete, updateAthlete } from '../services/repository';
import type { CompetitionLevel, UnitSystem } from '../types/models';
import { COMPETITION_LEVELS, competitionLevelLabel } from '../utils/age';
import { addAthleteLabel } from '../utils/workspaceCopy';

function normalizeBirthDate(raw: string): string | null {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  const yyyy = parsed.getFullYear();
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  const dd = String(parsed.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function AthleteFormPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { refresh, setActiveAthleteId, workspaceKind } = useApp();
  const reserved = id === 'new' || id === 'add';
  const isCreate =
    location.pathname.endsWith('/add') ||
    location.pathname.endsWith('/new') ||
    !id ||
    reserved;
  const isEdit = !isCreate;

  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('2015-01-01');
  const [level, setLevel] = useState<CompetitionLevel>('club');
  const [units, setUnits] = useState<UnitSystem>('metric');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit || !id || reserved) return;
    const a = getAthlete(id);
    if (!a) {
      setError('Athlete not found.');
      return;
    }
    setName(a.name);
    setBirthDate(a.birthDate);
    setLevel(a.competitionLevel);
    setUnits(a.preferredUnits);
    setNotes(a.notes);
  }, [id, isEdit, reserved]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Enter a name.');
      return;
    }
    const birth = normalizeBirthDate(birthDate);
    if (!birth) {
      setError('Choose a valid birth date.');
      return;
    }
    try {
      if (isEdit && id && !reserved) {
        updateAthlete(id, {
          name,
          birthDate: birth,
          competitionLevel: level,
          preferredUnits: units,
          notes,
        });
      } else {
        const athlete = createAthlete({
          name,
          birthDate: birth,
          competitionLevel: level,
          preferredUnits: units,
          notes,
        });
        setActiveAthleteId(athlete.id);
      }
      refresh();
      navigate('/athletes');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save athlete.');
    }
  }

  return (
    <>
      <h1>{isEdit ? 'Edit athlete' : addAthleteLabel(workspaceKind)}</h1>
      <p className="subtitle">Profiles stay on this browser until you enable sharing later.</p>
      {error ? (
        <div className="warning danger">
          <h3>Could not save</h3>
          <p>{error}</p>
        </div>
      ) : null}
      <form onSubmit={onSubmit}>
        <div className="field">
          <label className="label" htmlFor="name">
            Name
          </label>
          <input
            id="name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex"
            autoFocus
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="birth">
            Birth date
          </label>
          <input
            id="birth"
            className="input"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            required
          />
        </div>
        <div className="label">Competition level</div>
        <div className="chip-row">
          {COMPETITION_LEVELS.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip${level === item ? ' selected' : ''}`}
              onClick={() => setLevel(item)}
            >
              {competitionLevelLabel(item)}
            </button>
          ))}
        </div>
        <div className="label">Distance units</div>
        <div className="chip-row">
          <button
            type="button"
            className={`chip${units === 'metric' ? ' selected' : ''}`}
            onClick={() => setUnits('metric')}
          >
            Meters
          </button>
          <button
            type="button"
            className={`chip${units === 'imperial' ? ' selected' : ''}`}
            onClick={() => setUnits('imperial')}
          >
            Feet
          </button>
        </div>
        <div className="field">
          <label className="label" htmlFor="notes">
            Notes
          </label>
          <textarea
            id="notes"
            className="textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Injury history, club, goals…"
          />
        </div>
        <button type="submit" className="btn btn-primary">
          {isEdit ? 'Save changes' : 'Save athlete'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/athletes')}>
          Cancel
        </button>
      </form>
    </>
  );
}
