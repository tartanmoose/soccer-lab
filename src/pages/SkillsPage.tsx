import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  consecutiveCompleteDays,
  dailyJuggleTarget,
  localDateKey,
} from '../modules/skills/juggling';
import { stashNewRewards } from '../components/RewardToast';
import { getJuggleLog, listJuggleLogs, upsertJuggleLog } from '../services/repository';
import { syncRewardUnlocks } from '../services/rewards';
import { ageFromBirthDate, competitionLevelLabel } from '../utils/age';

export function SkillsPage() {
  const { activeAthlete, refresh } = useApp();
  const today = localDateKey();

  const target = useMemo(() => {
    if (!activeAthlete) return null;
    return dailyJuggleTarget(
      activeAthlete.competitionLevel,
      ageFromBirthDate(activeAthlete.birthDate),
    );
  }, [activeAthlete]);

  const existing = activeAthlete ? getJuggleLog(activeAthlete.id, today) : null;
  const [bestText, setBestText] = useState('');
  const [totalText, setTotalText] = useState('');

  useEffect(() => {
    if (!activeAthlete) return;
    const log = getJuggleLog(activeAthlete.id, today);
    setBestText(log ? String(log.bestStreak) : '');
    setTotalText(log && log.totalTouches ? String(log.totalTouches) : '');
  }, [activeAthlete, today]);

  if (!activeAthlete || !target) {
    return (
      <>
        <h1>Ball skills</h1>
        <p className="subtitle">Select an athlete first.</p>
        <Link className="btn btn-primary" to="/">
          Home
        </Link>
      </>
    );
  }

  const history = listJuggleLogs(activeAthlete.id);
  const streak = consecutiveCompleteDays(
    history.filter((h) => h.completed).map((h) => h.date),
    today,
  );
  const doneToday = existing?.completed ?? false;

  function save() {
    const athlete = activeAthlete;
    if (!athlete || !target) return;
    const best = Number(bestText);
    const total = Number(totalText || 0);
    if (!Number.isFinite(best) || best < 0) {
      alert('Enter your best consecutive juggle count (0 or more).');
      return;
    }
    upsertJuggleLog({
      athleteId: athlete.id,
      date: today,
      bestStreak: best,
      totalTouches: Number.isFinite(total) ? total : 0,
      targetStreak: target.targetStreak,
    });
    stashNewRewards(syncRewardUnlocks(athlete.id));
    refresh();
  }

  return (
    <>
      <h1>Ball skills</h1>
      <p className="subtitle">
        Daily juggling for {activeAthlete.name} ·{' '}
        {competitionLevelLabel(activeAthlete.competitionLevel)}. More technical work can land here
        later.
      </p>

      <div className="card">
        <div className="label">Today’s juggling challenge</div>
        <div className="distance-hero" style={{ textAlign: 'left' }}>
          {target.targetStreak} in a row
        </div>
        <p className="muted">{target.note}</p>
        {doneToday ? (
          <p className="muted">Target hit today. Streak: {streak} day{streak === 1 ? '' : 's'}.</p>
        ) : (
          <p className="dim">
            Log your best streak. Hit {target.targetStreak}+ to complete the day.
            {streak > 0 ? ` Current streak: ${streak}.` : ''}
          </p>
        )}
      </div>

      <div className="card">
        <div className="field">
          <label className="label" htmlFor="best">
            Best consecutive today
          </label>
          <input
            id="best"
            className="input"
            inputMode="numeric"
            value={bestText}
            onChange={(e) => setBestText(e.target.value)}
            placeholder={String(target.targetStreak)}
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="total">
            Total touches today (optional)
          </label>
          <input
            id="total"
            className="input"
            inputMode="numeric"
            value={totalText}
            onChange={(e) => setTotalText(e.target.value)}
            placeholder="e.g. 200"
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={save}>
          Save today’s juggle
        </button>
      </div>

      <div className="section-title">Recent days</div>
      {history.length === 0 && (
        <div className="card">
          <p className="empty">No juggle logs yet.</p>
        </div>
      )}
      {history.slice(0, 14).map((log) => (
        <div key={log.id} className="row-between">
          <div>
            <strong>{log.date}</strong>
            <div className="dim">
              Best {log.bestStreak} · target {log.targetStreak}
              {log.totalTouches ? ` · ${log.totalTouches} touches` : ''}
            </div>
          </div>
          <span className={log.completed ? 'pb-speed' : 'dim'}>
            {log.completed ? 'Done' : 'Short'}
          </span>
        </div>
      ))}
    </>
  );
}
