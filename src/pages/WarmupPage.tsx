import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SPRINT_WARMUP_CHECKLIST } from '../modules/sprint/prescriptions';

export function WarmupPage() {
  const navigate = useNavigate();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const allDone = useMemo(
    () => SPRINT_WARMUP_CHECKLIST.every((item) => checked[item.id]),
    [checked],
  );

  return (
    <>
      <h1>Warm-up</h1>
      <p className="subtitle">
        Tick each item before high-intensity sprints. A proper warm-up cuts injury risk and improves
        first-rep quality.
      </p>
      <div className="card">
        {SPRINT_WARMUP_CHECKLIST.map((item) => {
          const on = !!checked[item.id];
          return (
            <label
              key={item.id}
              className="row-between"
              style={{ cursor: 'pointer', alignItems: 'flex-start' }}
            >
              <span style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                  style={{ width: 20, height: 20, marginTop: 2 }}
                />
                <span>{item.label}</span>
              </span>
            </label>
          );
        })}
      </div>
      <button
        type="button"
        className="btn btn-primary btn-large"
        onClick={() => navigate(`/sprint/live?warmup=${allDone ? '1' : '0'}`)}
      >
        Ready — open live timer
      </button>
      {!allDone && (
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => navigate('/sprint/live?warmup=0')}
        >
          Skip warm-up checklist
        </button>
      )}
    </>
  );
}
