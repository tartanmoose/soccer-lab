import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { stashNewRewards } from '../components/RewardToast';
import { useApp } from '../context/AppContext';
import { COD_LEFT, COD_RIGHT, prescribe505 } from '../modules/agility/five05';
import { flattenPrescriptionReps } from '../modules/sprint/prescriptions';
import { saveManualSession } from '../services/repository';
import { syncRewardUnlocks } from '../services/rewards';
import { parseTimeInputToMs } from '../utils/units';

type Row = { key: string; side: string; timeText: string };

export function AgilityManualPage() {
  const { activeAthlete } = useApp();
  const navigate = useNavigate();
  const prescription = useMemo(() => {
    if (!activeAthlete) return null;
    return prescribe505(activeAthlete.birthDate, activeAthlete.competitionLevel);
  }, [activeAthlete]);

  const [rows, setRows] = useState<Row[]>([]);
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (!prescription || seeded) return;
    setRows(
      flattenPrescriptionReps(prescription).map((r, i) => ({
        key: `a-${i}`,
        side: r.blockLabel,
        timeText: '',
      })),
    );
    setSeeded(true);
  }, [prescription, seeded]);

  if (!activeAthlete) {
    return (
      <>
        <h1>Log 5-0-5</h1>
        <p className="subtitle">Select an athlete first.</p>
      </>
    );
  }

  function add(side: string) {
    setRows((prev) => [...prev, { key: `${Date.now()}-${prev.length}`, side, timeText: '' }]);
  }

  function save() {
    const athlete = activeAthlete;
    if (!athlete) return;
    const parsed = rows
      .map((r) => ({
        distanceMeters: 10,
        timeMs: parseTimeInputToMs(r.timeText),
        blockLabel: r.side,
      }))
      .filter(
        (r): r is { distanceMeters: number; timeMs: number; blockLabel: string } => r.timeMs != null,
      );
    if (parsed.length === 0) {
      alert('Enter at least one time (seconds).');
      return;
    }
    saveManualSession({
      athleteId: athlete.id,
      startedAt: new Date().toISOString(),
      notes: '5-0-5 COD (manual)',
      moduleId: 'agility',
      prescription,
      reps: parsed,
    });
    stashNewRewards(syncRewardUnlocks(athlete.id));
    navigate('/progress');
  }

  return (
    <>
      <h1>Log 5-0-5</h1>
      <p className="subtitle">
        Times for {activeAthlete.name}. Enter the B-to-B time only (5 m + turn + 5 m).
      </p>
      {rows.map((row, i) => (
        <div key={row.key} className="card">
          <div className="label">
            #{i + 1} · {row.side}
          </div>
          <input
            className="input"
            inputMode="decimal"
            placeholder="2.45"
            value={row.timeText}
            onChange={(e) =>
              setRows((prev) =>
                prev.map((r) => (r.key === row.key ? { ...r, timeText: e.target.value } : r)),
              )
            }
          />
        </div>
      ))}
      <div className="chip-row">
        <button type="button" className="chip" onClick={() => add(COD_LEFT)}>
          + Left
        </button>
        <button type="button" className="chip" onClick={() => add(COD_RIGHT)}>
          + Right
        </button>
      </div>
      <button type="button" className="btn btn-primary" onClick={save}>
        Save COD session
      </button>
    </>
  );
}
