import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { RewardStatus } from '../services/rewards';

const KEY = 'soccer_trainer_just_unlocked';

export function stashNewRewards(rewards: RewardStatus[]): void {
  if (rewards.length === 0) return;
  sessionStorage.setItem(
    KEY,
    JSON.stringify(rewards.map((r) => ({ id: r.id, title: r.title, blurb: r.blurb }))),
  );
  window.dispatchEvent(new Event('soccer-rewards'));
}

function readStash(): Array<{ id: string; title: string; blurb: string }> {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Array<{ id: string; title: string; blurb: string }>;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    sessionStorage.removeItem(KEY);
    return [];
  }
}

export function RewardToast() {
  const [items, setItems] = useState<Array<{ id: string; title: string; blurb: string }>>([]);

  useEffect(() => {
    const refresh = () => setItems(readStash());
    refresh();
    window.addEventListener('soccer-rewards', refresh);
    return () => window.removeEventListener('soccer-rewards', refresh);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="toast" role="status">
      <strong>Reward unlocked</strong>
      <p className="muted" style={{ margin: '0 0 8px' }}>
        {items.map((i) => i.title).join(' · ')}
      </p>
      <Link
        to="/rewards"
        className="btn btn-primary"
        style={{ marginBottom: 0 }}
        onClick={() => {
          sessionStorage.removeItem(KEY);
          setItems([]);
        }}
      >
        View rewards
      </Link>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ marginBottom: 0 }}
        onClick={() => {
          sessionStorage.removeItem(KEY);
          setItems([]);
        }}
      >
        Dismiss
      </button>
    </div>
  );
}
