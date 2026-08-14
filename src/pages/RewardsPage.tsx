import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { evaluateRewards, rewardSummary } from '../services/rewards';

const CATEGORY_LABEL: Record<string, string> = {
  start: 'Start',
  volume: 'Volume',
  quality: 'Quality',
  speed: 'Speed',
  habit: 'Habit',
};

export function RewardsPage() {
  const { activeAthlete } = useApp();

  if (!activeAthlete) {
    return (
      <>
        <h1>Rewards</h1>
        <p className="subtitle">Select an athlete first.</p>
        <Link className="btn btn-primary" to="/">
          Home
        </Link>
      </>
    );
  }

  const rewards = evaluateRewards(activeAthlete.id);
  const summary = rewardSummary(activeAthlete.id);
  const categories = ['start', 'volume', 'quality', 'speed', 'habit'];

  return (
    <>
      <h1>Rewards</h1>
      <p className="subtitle">
        {activeAthlete.name} — {summary.unlocked} / {summary.total} unlocked. Goals stay encouraging
        and skill-based, not comparison-only.
      </p>

      {categories.map((cat) => (
        <section key={cat}>
          <div className="section-title">{CATEGORY_LABEL[cat]}</div>
          <div className="reward-grid">
            {rewards
              .filter((r) => r.category === cat)
              .map((r) => {
                const pct = Math.round((r.progress / r.target) * 100);
                return (
                  <article
                    key={r.id}
                    className={`reward-tile${r.unlocked ? ' unlocked' : ''}`}
                  >
                    <div className="mark">{r.unlocked ? 'Unlocked' : `${r.progress}/${r.target}`}</div>
                    <h3>{r.title}</h3>
                    <p>{r.blurb}</p>
                    <div className="bar" aria-hidden>
                      <span style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  </article>
                );
              })}
          </div>
        </section>
      ))}
    </>
  );
}
