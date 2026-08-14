import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { prescribeYoYo } from '../modules/endurance/yoyo';
import { ageBandLabel, ageFromBirthDate } from '../utils/age';

export function EnduranceHubPage() {
  const { activeAthlete } = useApp();
  const navigate = useNavigate();

  const plan = useMemo(() => {
    if (!activeAthlete) return null;
    return prescribeYoYo(activeAthlete.birthDate, activeAthlete.competitionLevel);
  }, [activeAthlete]);

  if (!activeAthlete || !plan) {
    return (
      <>
        <h1>Endurance</h1>
        <p className="subtitle">Select an athlete first.</p>
        <Link className="btn btn-primary" to="/">
          Home
        </Link>
      </>
    );
  }

  const age = ageFromBirthDate(activeAthlete.birthDate);

  return (
    <>
      <h1>Yo-Yo shuttle</h1>
      <p className="subtitle">
        {activeAthlete.name} (age {age}, {ageBandLabel(plan.ageBand)}). Soccer is stop-start, not a
        long jog — this is the best single endurance test for that.
      </p>

      <div className="card">
        <div className="label">Why this one</div>
        <p className="muted">
          The Yo-Yo Intermittent Recovery test is the most used soccer endurance test in research
          and academies. You shuttle, rest 10 seconds, then go a bit faster. Score is metres
          completed — easy to track and to compare on the leaderboard.
        </p>
      </div>

      <div className="card">
        <div className="label">Your version</div>
        <p className="muted">
          {plan.shuttleMeters} m shuttles · start {plan.startKmh} km/h · {plan.restSeconds}s rest
          after every two shuttles · about {plan.sessionsPerWeek}× per week.
        </p>
        <p className="dim">
          Kids / support start slower and (under 12) use 16 m. Club and high-performance use the
          classic 20 m from 10 km/h.
        </p>
        <ol className="muted" style={{ paddingLeft: 18 }}>
          <li>Place two cones {plan.shuttleMeters} m apart.</li>
          <li>The app beeps. Reach the far cone by the beep, then come back on the next.</li>
          <li>After two shuttles, jog or walk for 10 seconds.</li>
          <li>Tap I’m out when you miss the line. We save metres completed.</li>
        </ol>
      </div>

      {plan.notes.map((note) => (
        <p key={note} className="dim" style={{ margin: '4px 0' }}>
          • {note}
        </p>
      ))}

      <button
        type="button"
        className="btn btn-primary btn-large"
        onClick={() => navigate('/endurance/live')}
      >
        Start guided shuttle
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => navigate('/endurance/manual')}
      >
        Log metres manually
      </button>
    </>
  );
}
