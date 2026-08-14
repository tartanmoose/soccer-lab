import type { AgeBand } from '../types/models';
import { ageBandFromAge, ageBandLabel } from './age';
import { msToSpeedMps } from './units';

const MPS_TO_KPH = 3.6;
const MPS_TO_MPH = 2.2369362921;

export type SpeedBandId = 'building' | 'solid' | 'strong' | 'standout';

export type SpeedInsight = {
  mps: number;
  kph: number;
  mph: number;
  band: SpeedBandId;
  rankLabel: string;
  ageGroupLabel: string;
  encouragement: string;
  disclaimer: string;
};

export function formatSpeedBoth(distanceMeters: number, timeMs: number): string {
  const mps = msToSpeedMps(distanceMeters, timeMs);
  if (mps <= 0) return '—';
  return `${mpsToKph(mps).toFixed(1)} kph · ${mpsToMph(mps).toFixed(1)} mph`;
}

export function mpsToKph(mps: number): number {
  return mps * MPS_TO_KPH;
}

export function mpsToMph(mps: number): number {
  return mps * MPS_TO_MPH;
}

function baseThresholdsMps(band: AgeBand): [number, number, number] {
  switch (band) {
    case 'child':
      return [4.2, 5.2, 6.0];
    case 'youth':
      return [4.8, 5.8, 6.6];
    case 'teen':
      return [5.3, 6.4, 7.3];
    case 'adult':
      return [5.2, 6.3, 7.2];
    case 'masters':
      return [4.5, 5.5, 6.3];
  }
}

function distanceFactor(distanceMeters: number): number {
  if (distanceMeters <= 8) return 0.88;
  if (distanceMeters <= 12) return 0.94;
  if (distanceMeters <= 18) return 0.98;
  if (distanceMeters <= 25) return 1.0;
  if (distanceMeters <= 35) return 1.04;
  return 1.08;
}

function classifyBand(mps: number, solid: number, strong: number, standout: number): SpeedBandId {
  if (mps >= standout) return 'standout';
  if (mps >= strong) return 'strong';
  if (mps >= solid) return 'solid';
  return 'building';
}

function rankLabelFor(band: SpeedBandId, ageGroupLabel: string): string {
  switch (band) {
    case 'building':
      return `Building speed for ${ageGroupLabel}`;
    case 'solid':
      return `Solid for ${ageGroupLabel}`;
    case 'strong':
      return `Strong vs many peers in ${ageGroupLabel}`;
    case 'standout':
      return `Standout speed for ${ageGroupLabel}`;
  }
}

function encouragementFor(band: SpeedBandId, age: number, mph: number, kph: number): string {
  const speedLine = `${kph.toFixed(1)} kph (${mph.toFixed(1)} mph)`;
  switch (band) {
    case 'building':
      return age < 18
        ? `You're at ${speedLine} — every quality rep trains your brain and body to fire faster. Consistency beats perfection.`
        : `You're at ${speedLine}. Speed is a skill at any age — sharp warm-ups, full rest, and clean mechanics will move this needle.`;
    case 'solid':
      return age < 18
        ? `Nice work at ${speedLine}. You're in a healthy band for your age group. Small weekly gains add up.`
        : `Solid session at ${speedLine}. You're moving well for your age group. Keep quality high and rest honest.`;
    case 'strong':
      return age < 18
        ? `Impressive — ${speedLine} puts you among the quicker athletes in your age group. Stay humble and keep technique crisp.`
        : `Strong speed at ${speedLine}. You're ahead of many peers. Maintain warm-up, recovery, and quality over volume.`;
    case 'standout':
      return age < 18
        ? `Wow — ${speedLine} is standout for your age group. Keep chasing personal bests and enjoy how fast you're becoming.`
        : `Standout effort at ${speedLine}. Elite-pathway territory for phone-timed short sprints. Keep stacking quality sessions.`;
  }
}

export function getSpeedInsight(
  distanceMeters: number,
  timeMs: number,
  ageYears: number,
): SpeedInsight | null {
  const mps = msToSpeedMps(distanceMeters, timeMs);
  if (mps <= 0 || !Number.isFinite(mps)) return null;

  const ageBand = ageBandFromAge(ageYears);
  const ageGroupLabel = ageBandLabel(ageBand);
  const [solid0, strong0, standout0] = baseThresholdsMps(ageBand);
  const factor = distanceFactor(distanceMeters);
  const band = classifyBand(mps, solid0 * factor, strong0 * factor, standout0 * factor);
  const kph = mpsToKph(mps);
  const mph = mpsToMph(mps);

  return {
    mps,
    kph,
    mph,
    band,
    rankLabel: rankLabelFor(band, ageGroupLabel),
    ageGroupLabel,
    encouragement: encouragementFor(band, ageYears, mph, kph),
    disclaimer:
      'Rough guide only: browser/hand timing, surface, wind, and fatigue all matter. Short sprints measure acceleration more than flying top speed.',
  };
}

export function getSessionSpeedInsight(
  reps: Array<{ distanceMeters: number; timeMs: number }>,
  ageYears: number,
): { avg: SpeedInsight | null; best: SpeedInsight | null; primaryDistanceMeters: number | null } {
  if (reps.length === 0) {
    return { avg: null, best: null, primaryDistanceMeters: null };
  }

  const totalDistance = reps.reduce((s, r) => s + r.distanceMeters, 0);
  const totalTimeMs = reps.reduce((s, r) => s + r.timeMs, 0);
  const avg = getSpeedInsight(totalDistance, totalTimeMs, ageYears);

  let bestRep = reps[0];
  let bestMps = msToSpeedMps(bestRep.distanceMeters, bestRep.timeMs);
  for (const r of reps) {
    const m = msToSpeedMps(r.distanceMeters, r.timeMs);
    if (m > bestMps) {
      bestMps = m;
      bestRep = r;
    }
  }
  const best = getSpeedInsight(bestRep.distanceMeters, bestRep.timeMs, ageYears);

  const counts = new Map<number, number>();
  for (const r of reps) {
    counts.set(r.distanceMeters, (counts.get(r.distanceMeters) ?? 0) + 1);
  }
  let primaryDistanceMeters = reps[0].distanceMeters;
  let maxCount = 0;
  for (const [d, n] of counts) {
    if (n > maxCount) {
      maxCount = n;
      primaryDistanceMeters = d;
    }
  }

  return { avg, best, primaryDistanceMeters };
}

export function bandAccentColor(band: SpeedBandId): string {
  switch (band) {
    case 'building':
      return '#8d8d8d';
    case 'solid':
      return '#ff5a1f';
    case 'strong':
      return '#161616';
    case 'standout':
      return '#ff5a1f';
  }
}
