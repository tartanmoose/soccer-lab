import { REWARD_CATALOG, type RewardDef, type RewardId } from '../modules/rewards/catalog';
import type { SprintRep, TrainingSession } from '../types/models';
import { ageFromBirthDate } from '../utils/age';
import { getSpeedInsight } from '../utils/speed';
import { consecutiveCompleteDays, touchesForLog } from '../modules/skills/juggling';
import {
  getAthlete,
  getDistanceTrends,
  getEnduranceBests,
  getPersonalBests,
  listJuggleLogs,
  listRepsForSession,
  listSessionsForAthlete,
} from './repository';
import { loadWorkspace, saveWorkspace } from '../data/localStore';

export type RewardStatus = RewardDef & {
  unlocked: boolean;
  unlockedAt: string | null;
  progress: number;
  target: number;
};

function isoWeekKey(iso: string): string {
  const d = new Date(iso);
  const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

function hoursBetween(a: string, b: string): number {
  return Math.abs(new Date(a).getTime() - new Date(b).getTime()) / 36e5;
}

function completedSprintSessions(athleteId: string): TrainingSession[] {
  return listSessionsForAthlete(athleteId)
    .filter((s) => s.moduleId === 'sprint')
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
}

function completedCodSessions(athleteId: string): TrainingSession[] {
  return listSessionsForAthlete(athleteId).filter((s) => s.moduleId === 'agility');
}

function allReps(sessions: TrainingSession[]): SprintRep[] {
  return sessions.flatMap((s) => listRepsForSession(s.id));
}

export function evaluateRewards(athleteId: string): RewardStatus[] {
  const athlete = getAthlete(athleteId);
  const sessions = completedSprintSessions(athleteId);
  const reps = allReps(sessions);
  const age = athlete ? ageFromBirthDate(athlete.birthDate) : 18;
  const unlocks = loadWorkspace().rewardUnlocks[athleteId] ?? {};

  const sessionCount = sessions.length;
  const sprintCount = reps.length;
  const warmupCount = sessions.filter((s) => s.warmupCompleted).length;
  const liveCount = sessions.filter((s) => s.source === 'live').length;
  const customCount = sessions.filter((s) => !s.prescriptionJson).length;
  const twentyCount = reps.filter((r) => r.distanceMeters === 20).length;

  const pbs = getPersonalBests(athleteId);
  let pbClimb = false;
  for (const pb of pbs) {
    const trend = getDistanceTrends(athleteId, pb.distanceMeters);
    if (trend.length >= 2 && trend[trend.length - 1].bestMs < trend[0].bestMs) {
      pbClimb = true;
      break;
    }
  }

  let bestBand: 'building' | 'solid' | 'strong' | 'standout' | null = null;
  for (const r of reps) {
    const insight = getSpeedInsight(r.distanceMeters, r.timeMs, age);
    if (!insight) continue;
    if (insight.band === 'standout') bestBand = 'standout';
    else if (insight.band === 'strong' && bestBand !== 'standout') bestBand = 'strong';
    else if (insight.band === 'solid' && !bestBand) bestBand = 'solid';
    else if (!bestBand) bestBand = insight.band;
  }

  let weekDouble = false;
  for (let i = 0; i < sessions.length; i++) {
    const windowEnd = new Date(sessions[i].startedAt);
    windowEnd.setDate(windowEnd.getDate() + 7);
    const inWindow = sessions.filter((s) => {
      const t = new Date(s.startedAt).getTime();
      return t >= new Date(sessions[i].startedAt).getTime() && t <= windowEnd.getTime();
    }).length;
    if (inWindow >= 2) {
      weekDouble = true;
      break;
    }
  }

  let comeback = false;
  for (let i = 1; i < sessions.length; i++) {
    if (hoursBetween(sessions[i].startedAt, sessions[i - 1].startedAt) >= 24 * 14) {
      comeback = true;
      break;
    }
  }

  const weeks = new Set(sessions.map((s) => isoWeekKey(s.startedAt)));

  const juggleLogs = listJuggleLogs(athleteId);
  const totalTouches = juggleLogs.reduce((sum, log) => sum + touchesForLog(log), 0);
  const juggleDaysDone = juggleLogs.filter((log) => log.completed).length;
  const juggleStreak = consecutiveCompleteDays(
    juggleLogs.filter((log) => log.completed).map((log) => log.date),
  );
  const codCount = completedCodSessions(athleteId).length;
  const yoyo = getEnduranceBests(athleteId);

  const progress: Record<RewardId, { current: number; target: number; unlocked: boolean }> = {
    first_session: { current: Math.min(sessionCount, 1), target: 1, unlocked: sessionCount >= 1 },
    sessions_5: { current: Math.min(sessionCount, 5), target: 5, unlocked: sessionCount >= 5 },
    sessions_10: { current: Math.min(sessionCount, 10), target: 10, unlocked: sessionCount >= 10 },
    sessions_25: { current: Math.min(sessionCount, 25), target: 25, unlocked: sessionCount >= 25 },
    sprints_25: { current: Math.min(sprintCount, 25), target: 25, unlocked: sprintCount >= 25 },
    sprints_100: { current: Math.min(sprintCount, 100), target: 100, unlocked: sprintCount >= 100 },
    warmup_habit: { current: Math.min(warmupCount, 5), target: 5, unlocked: warmupCount >= 5 },
    live_clock: { current: Math.min(liveCount, 1), target: 1, unlocked: liveCount >= 1 },
    custom_builder: { current: Math.min(customCount, 1), target: 1, unlocked: customCount >= 1 },
    twenty_metre_lab: {
      current: Math.min(twentyCount, 20),
      target: 20,
      unlocked: twentyCount >= 20,
    },
    pb_climber: { current: pbClimb ? 1 : 0, target: 1, unlocked: pbClimb },
    strong_gear: {
      current: bestBand === 'strong' || bestBand === 'standout' ? 1 : 0,
      target: 1,
      unlocked: bestBand === 'strong' || bestBand === 'standout',
    },
    standout: {
      current: bestBand === 'standout' ? 1 : 0,
      target: 1,
      unlocked: bestBand === 'standout',
    },
    week_double: { current: weekDouble ? 1 : 0, target: 1, unlocked: weekDouble },
    comeback: { current: comeback ? 1 : 0, target: 1, unlocked: comeback },
    month_maker: {
      current: Math.min(weeks.size, 4),
      target: 4,
      unlocked: weeks.size >= 4,
    },
    first_juggle: {
      current: Math.min(juggleLogs.length, 1),
      target: 1,
      unlocked: juggleLogs.length >= 1,
    },
    juggle_500: {
      current: Math.min(totalTouches, 500),
      target: 500,
      unlocked: totalTouches >= 500,
    },
    juggle_2000: {
      current: Math.min(totalTouches, 2000),
      target: 2000,
      unlocked: totalTouches >= 2000,
    },
    juggle_week: {
      current: Math.min(Math.max(juggleDaysDone, juggleStreak), 7),
      target: 7,
      unlocked: juggleDaysDone >= 7,
    },
    first_cod: {
      current: Math.min(codCount, 1),
      target: 1,
      unlocked: codCount >= 1,
    },
    first_yoyo: {
      current: yoyo ? 1 : 0,
      target: 1,
      unlocked: Boolean(yoyo),
    },
  };

  return REWARD_CATALOG.map((def) => {
    const p = progress[def.id] ?? { current: 0, target: 1, unlocked: false };
    return {
      ...def,
      unlocked: p.unlocked,
      unlockedAt: p.unlocked ? (unlocks[def.id] ?? null) : null,
      progress: p.current,
      target: p.target,
    };
  });
}

/** Persist first-unlock timestamps. Returns rewards unlocked this call. */
export function syncRewardUnlocks(athleteId: string): RewardStatus[] {
  const evaluated = evaluateRewards(athleteId);
  const ws = loadWorkspace();
  const existing = { ...(ws.rewardUnlocks[athleteId] ?? {}) };
  const newly: RewardStatus[] = [];
  const now = new Date().toISOString();

  for (const reward of evaluated) {
    if (reward.unlocked && !existing[reward.id]) {
      existing[reward.id] = now;
      newly.push({ ...reward, unlockedAt: now });
    }
  }

  if (newly.length > 0) {
    ws.rewardUnlocks[athleteId] = existing;
    saveWorkspace(ws);
  }

  return newly;
}

export function rewardSummary(athleteId: string): {
  unlocked: number;
  total: number;
  latest: RewardStatus | null;
} {
  const all = evaluateRewards(athleteId);
  const unlocked = all.filter((r) => r.unlocked);
  const latest =
    [...unlocked].sort((a, b) => (b.unlockedAt ?? '').localeCompare(a.unlockedAt ?? ''))[0] ??
    null;
  return { unlocked: unlocked.length, total: all.length, latest };
}
