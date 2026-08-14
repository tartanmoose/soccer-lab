import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { stashNewRewards } from '../components/RewardToast';
import { useApp } from '../context/AppContext';
import { prescribeYoYo } from '../modules/endurance/yoyo';
import { saveManualSession } from '../services/repository';
import { syncRewardUnlocks } from '../services/rewards';

export function EnduranceManualPage() {
  const { activeAthlete } = useApp();
  const navigate = useNavigate();
  const plan = useMemo(() => {
    if (!activeAthlete) return null;
    return prescribeYoYo(activeAthlete.birthDate, activeAthlete.competitionLevel);
  }, [activeAthlete]);
  const [metersText, setMetersText] = useState('');

  if (!activeAthlete || !plan) {
    return <p className="muted">Select an athlete first.</p>;
  }

  function save() {
    const athlete = activeAthlete;
    if (!athlete) return;
    const meters = Number(metersText);
    if (!Number.isFinite(meters) || meters <= 0) {
      alert('Enter metres completed (e.g. 480).');
      return;
    }
    saveManualSession({
      athleteId: athlete.id,
      startedAt: new Date().toISOString(),
      notes: 'Yo-Yo shuttle (manual)',
      moduleId: 'endurance',
      reps: [{ distanceMeters: meters, timeMs: meters * 10, blockLabel: `Yo-Yo · ${meters} m` }],
    });
    stashNewRewards(syncRewardUnlocks(athlete.id));
    navigate('/progress');
  }

  return (
    <>
      <h1>Log shuttle</h1>
      <p className="subtitle">
        Forgot the phone during the test? Enter total metres for {activeAthlete.name}. A 20 m
        out-and-back is 40 m.
      </p>
      <div className="field">
        <label className="label" htmlFor="m">
          Metres completed
        </label>
        <input
          id="m"
          className="input"
          inputMode="numeric"
          value={metersText}
          onChange={(e) => setMetersText(e.target.value)}
          placeholder="480"
        />
      </div>
      <button type="button" className="btn btn-primary" onClick={save}>
        Save endurance score
      </button>
    </>
  );
}
