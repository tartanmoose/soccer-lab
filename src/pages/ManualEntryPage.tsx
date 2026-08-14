import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { stashNewRewards } from '../components/RewardToast';
import { prescribeSprintSession } from '../modules/sprint/prescriptions';
import { saveManualSession } from '../services/repository';
import { syncRewardUnlocks } from '../services/rewards';
import {
  EXTRA_DISTANCES_METERS,
  FIXED_DISTANCES_METERS,
  distanceUnitLabel,
  formatDistance,
  parseDistanceToMeters,
  parseTimeInputToMs,
} from '../utils/units';

type ManualMode = 'prescribed' | 'custom';
type ManualRow = {
  key: string;
  distanceMeters: number;
  timeText: string;
  blockLabel: string;
};

function todayLocalIsoDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function seedFromPrescription(
  prescription: ReturnType<typeof prescribeSprintSession> | null,
): ManualRow[] {
  if (!prescription) return [];
  const rows: ManualRow[] = [];
  let i = 0;
  for (const block of prescription.blocks) {
    for (let r = 0; r < block.reps; r++) {
      rows.push({
        key: `seed-${i++}`,
        distanceMeters: block.distanceMeters,
        timeText: '',
        blockLabel: block.label,
      });
    }
  }
  return rows;
}

function summarize(
  reps: Array<{ distanceMeters: number }>,
  units: 'metric' | 'imperial',
): string {
  const counts = new Map<number, number>();
  for (const r of reps) counts.set(r.distanceMeters, (counts.get(r.distanceMeters) ?? 0) + 1);
  return Array.from(counts.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([m, n]) => `${n} × ${formatDistance(m, units)}`)
    .join('\n');
}

export function ManualEntryPage() {
  const { activeAthlete } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialMode: ManualMode = params.get('mode') === 'custom' ? 'custom' : 'prescribed';

  const prescription = useMemo(() => {
    if (!activeAthlete) return null;
    return prescribeSprintSession(activeAthlete.birthDate, activeAthlete.competitionLevel);
  }, [activeAthlete]);

  const [mode, setMode] = useState<ManualMode>(initialMode);
  const [date, setDate] = useState(todayLocalIsoDate());
  const [sessionTitle, setSessionTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [rows, setRows] = useState<ManualRow[]>([]);
  const [seededKey, setSeededKey] = useState<string | null>(null);
  const [bulkCount, setBulkCount] = useState('1');
  const [customDistance, setCustomDistance] = useState('');
  const [selectedDistance, setSelectedDistance] = useState(20);
  const [editingKey, setEditingKey] = useState<string | null>(null);

  useEffect(() => {
    if (!activeAthlete) return;
    const key = `${activeAthlete.id}:${mode}`;
    if (seededKey === key) return;
    if (mode === 'prescribed') {
      setRows(seedFromPrescription(prescription));
      setSessionTitle('');
    } else {
      setRows([]);
      setSessionTitle('Custom session');
    }
    setSeededKey(key);
  }, [activeAthlete, prescription, mode, seededKey]);

  const filled = useMemo(
    () =>
      rows
        .map((r) => ({
          distanceMeters: r.distanceMeters,
          timeMs: parseTimeInputToMs(r.timeText),
          blockLabel: r.blockLabel,
        }))
        .filter(
          (r): r is { distanceMeters: number; timeMs: number; blockLabel: string } =>
            r.timeMs != null,
        ),
    [rows],
  );

  if (!activeAthlete) {
    return (
      <>
        <h1>Manual entry</h1>
        <p className="subtitle">Select an athlete first.</p>
      </>
    );
  }

  const unitLabel = distanceUnitLabel(activeAthlete.preferredUnits);
  const allDistances = [...FIXED_DISTANCES_METERS, ...EXTRA_DISTANCES_METERS];

  function switchMode(next: ManualMode) {
    if (next === mode) return;
    if (rows.some((r) => r.timeText.trim()) && !confirm('Switch type? Entered times will clear.')) {
      return;
    }
    setSeededKey(null);
    setMode(next);
  }

  function addRows(distanceMeters: number, count: number, blockLabel?: string) {
    const label =
      blockLabel ??
      (mode === 'custom'
        ? sessionTitle.trim() || 'Custom'
        : formatDistance(distanceMeters, activeAthlete!.preferredUnits));
    const n = Math.max(1, Math.min(30, Math.round(count)));
    setRows((prev) => {
      const next = [...prev];
      for (let i = 0; i < n; i++) {
        next.push({
          key: `${Date.now()}-${i}-${Math.random()}`,
          distanceMeters,
          timeText: '',
          blockLabel: label,
        });
      }
      return next;
    });
  }

  function onSave() {
    const athlete = activeAthlete;
    if (!athlete) return;
    if (filled.length === 0) {
      alert('Add at least one timed rep.');
      return;
    }
    if (
      !confirm(
        `Save ${filled.length} sprint(s)?\n\n${summarize(filled, athlete.preferredUnits)}`,
      )
    ) {
      return;
    }
    const noteParts = [
      mode === 'custom' ? 'Custom session' : 'Prescribed plan (manual entry)',
      sessionTitle.trim() || null,
      notes.trim() || null,
    ].filter(Boolean);

    saveManualSession({
      athleteId: athlete.id,
      startedAt: new Date(`${date}T12:00:00`).toISOString(),
      notes: noteParts.join(' · '),
      prescription: mode === 'prescribed' ? prescription : null,
      warmupCompleted: false,
      reps: filled,
    });
    stashNewRewards(syncRewardUnlocks(athlete.id));
    navigate('/progress');
  }

  return (
    <>
      <h1>Manual entry</h1>
      <p className="subtitle">
        Log times for {activeAthlete.name} — prescribed plan or a fully custom session.
      </p>

      <div className="label">Session type</div>
      <div className="chip-row">
        <button
          type="button"
          className={`chip${mode === 'prescribed' ? ' selected' : ''}`}
          onClick={() => switchMode('prescribed')}
        >
          Prescribed plan
        </button>
        <button
          type="button"
          className={`chip${mode === 'custom' ? ' selected' : ''}`}
          onClick={() => switchMode('custom')}
        >
          Custom session
        </button>
      </div>

      <div className="field">
        <label className="label" htmlFor="date">
          Session date
        </label>
        <input
          id="date"
          className="input"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {mode === 'custom' && (
        <div className="field">
          <label className="label" htmlFor="title">
            Session name
          </label>
          <input
            id="title"
            className="input"
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            placeholder="Flying 30s, hill sprints…"
          />
        </div>
      )}

      <div className="field">
        <label className="label" htmlFor="notes">
          Notes
        </label>
        <textarea
          id="notes"
          className="textarea"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="card">
        <strong>Add reps</strong>
        <p className="dim">Choose count, then a distance.</p>
        <div className="chip-row">
          {['1', '2', '3', '4', '5', '6', '8', '10'].map((n) => (
            <button
              key={n}
              type="button"
              className={`chip${bulkCount === n ? ' selected' : ''}`}
              onClick={() => setBulkCount(n)}
            >
              ×{n}
            </button>
          ))}
        </div>
        <div className="chip-row">
          {allDistances.map((d) => (
            <button
              key={d}
              type="button"
              className={`chip${selectedDistance === d ? ' selected' : ''}`}
              onClick={() => {
                setSelectedDistance(d);
                addRows(d, Number(bulkCount) || 1);
              }}
            >
              + {formatDistance(d, activeAthlete.preferredUnits)}
            </button>
          ))}
        </div>
        <div className="field">
          <label className="label" htmlFor="customDist">
            Custom distance ({unitLabel})
          </label>
          <input
            id="customDist"
            className="input"
            value={customDistance}
            onChange={(e) => setCustomDistance(e.target.value)}
            inputMode="decimal"
          />
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            const meters = parseDistanceToMeters(customDistance, activeAthlete.preferredUnits);
            if (meters == null) {
              alert(`Enter a valid distance in ${unitLabel}`);
              return;
            }
            addRows(meters, Number(bulkCount) || 1, sessionTitle.trim() || 'Custom');
            setCustomDistance('');
          }}
        >
          Add custom distance
        </button>
      </div>

      <div className="card">
        <div className="row-between" style={{ border: 'none', paddingTop: 0 }}>
          <strong>Times ({rows.length} rows)</strong>
          {rows.length > 0 && (
            <button type="button" className="list-action" onClick={() => setRows([])}>
              Clear all
            </button>
          )}
        </div>
        {rows.length === 0 && <p className="empty">No reps yet.</p>}
        {rows.map((row, index) => (
          <div key={row.key} style={{ borderBottom: '1px solid var(--border)', padding: '10px 0' }}>
            <div className="row-between" style={{ border: 'none', padding: 0 }}>
              <strong style={{ color: 'var(--primary)' }}>
                #{index + 1} · {formatDistance(row.distanceMeters, activeAthlete.preferredUnits)}
                {row.blockLabel ? ` · ${row.blockLabel}` : ''}
              </strong>
              <button
                type="button"
                className="list-action"
                style={{ color: 'var(--primary)' }}
                onClick={() => setEditingKey((k) => (k === row.key ? null : row.key))}
              >
                Change m
              </button>
            </div>
            {editingKey === row.key && (
              <div className="chip-row">
                {allDistances.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`chip${row.distanceMeters === d ? ' selected' : ''}`}
                    onClick={() => {
                      setRows((prev) =>
                        prev.map((r) =>
                          r.key === row.key ? { ...r, distanceMeters: d } : r,
                        ),
                      );
                      setEditingKey(null);
                    }}
                  >
                    {formatDistance(d, activeAthlete.preferredUnits)}
                  </button>
                ))}
              </div>
            )}
            <div className="field" style={{ marginTop: 8, marginBottom: 4 }}>
              <label className="label">Time (seconds)</label>
              <input
                className="input"
                value={row.timeText}
                onChange={(e) =>
                  setRows((prev) =>
                    prev.map((r) =>
                      r.key === row.key ? { ...r, timeText: e.target.value } : r,
                    ),
                  )
                }
                placeholder="1.92"
                inputMode="decimal"
              />
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setRows((prev) => prev.filter((r) => r.key !== row.key))}
            >
              Remove rep
            </button>
          </div>
        ))}
      </div>

      {filled.length > 0 && (
        <div className="card">
          <strong>Will save</strong>
          <pre style={{ margin: '8px 0', color: 'var(--text)', fontWeight: 700 }}>
            {summarize(filled, activeAthlete.preferredUnits)}
          </pre>
          <p className="dim">{filled.length} timed rep(s). Empty times are skipped.</p>
        </div>
      )}

      <button type="button" className="btn btn-primary btn-large" onClick={onSave}>
        {mode === 'custom' ? 'Save custom session' : 'Save manual session'}
      </button>
    </>
  );
}
