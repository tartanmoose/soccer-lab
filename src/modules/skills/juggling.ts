import type { AgeBand, CompetitionLevel } from '../../types/models';
import { ageBandFromAge } from '../../utils/age';

/**
 * Daily consecutive-juggle target.
 * Level is the main lever; age band slightly eases the target for younger players.
 * Easy to tweak later.
 */
export function dailyJuggleTarget(
  level: CompetitionLevel,
  ageYears: number,
): { targetStreak: number; note: string } {
  const baseByLevel: Record<CompetitionLevel, number> = {
    support: 15,
    recreational: 30,
    club: 50,
    academy: 80,
    high_performance: 120,
  };

  let target = baseByLevel[level];
  const band: AgeBand = ageBandFromAge(ageYears);

  if (band === 'child') target = Math.round(target * 0.55);
  else if (band === 'youth') target = Math.round(target * 0.75);
  else if (band === 'masters') target = Math.round(target * 0.85);

  target = Math.max(8, target);

  const note =
    band === 'child'
      ? 'Keep it playful. Feet, thighs, or a bounce on the ground still counts as a touch if you stay in control.'
      : 'Count consecutive touches without the ball hitting the ground. Use your best streak of the day.';

  return { targetStreak: target, note };
}

export function localDateKey(d = new Date()): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function touchesForLog(log: { bestStreak: number; totalTouches: number }): number {
  return Math.max(log.totalTouches, log.bestStreak);
}

export function summarizeJuggleLogs(
  logs: Array<{
    date: string;
    bestStreak: number;
    totalTouches: number;
    completed: boolean;
  }>,
): {
  totalBalls: number;
  bestStreak: number;
  daysLogged: number;
  daysCompleted: number;
  streak: number;
  daily: Array<{ date: string; balls: number }>;
} {
  const totalBalls = logs.reduce((sum, log) => sum + touchesForLog(log), 0);
  const bestStreak = logs.reduce((max, log) => Math.max(max, log.bestStreak), 0);
  const daysCompleted = logs.filter((log) => log.completed).length;
  return {
    totalBalls,
    bestStreak,
    daysLogged: logs.length,
    daysCompleted,
    streak: consecutiveCompleteDays(logs.filter((log) => log.completed).map((log) => log.date)),
    daily: [...logs]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((log) => ({ date: log.date, balls: touchesForLog(log) })),
  };
}

export function consecutiveCompleteDays(
  datesCompleted: string[],
  today = localDateKey(),
): number {
  const set = new Set(datesCompleted);
  let streak = 0;
  const cursor = new Date(today + 'T00:00:00');
  // If today is not done yet, start from yesterday so a live streak still shows
  if (!set.has(today)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const key = localDateKey(cursor);
    if (!set.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
