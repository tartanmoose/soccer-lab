import type { AgeBand, CompetitionLevel } from '../../types/models';
import { ageBandFromAge, ageFromBirthDate } from '../../utils/age';

/** Simplified Yo-Yo IR1-style shuttle for a park + phone. */
export type ShuttleStage = {
  level: number;
  kmh: number;
  shuttles: number;
};

export function shuttleDistanceMeters(band: AgeBand): number {
  return band === 'child' ? 16 : 20;
}

export function startKmh(band: AgeBand, level: CompetitionLevel): number {
  if (band === 'child' || level === 'support') return 8;
  if (band === 'youth' || band === 'masters' || level === 'recreational') return 9;
  return 10;
}

/** 2 shuttles (out + back) then 10 s rest, speed +0.5 km/h each level. */
export function buildStages(band: AgeBand, competition: CompetitionLevel): ShuttleStage[] {
  const start = startKmh(band, competition);
  const stages: ShuttleStage[] = [];
  let kmh = start;
  for (let level = 1; level <= 18; level++) {
    stages.push({ level, kmh: Math.round(kmh * 10) / 10, shuttles: 2 });
    kmh += 0.5;
  }
  return stages;
}

export function secondsForShuttle(meters: number, kmh: number): number {
  const mps = kmh / 3.6;
  return meters / mps;
}

export function prescribeYoYo(
  birthDate: string,
  competitionLevel: CompetitionLevel,
): {
  ageBand: AgeBand;
  shuttleMeters: number;
  startKmh: number;
  restSeconds: number;
  sessionsPerWeek: number;
  notes: string[];
  stages: ShuttleStage[];
} {
  const age = ageFromBirthDate(birthDate);
  const band = ageBandFromAge(age);
  const shuttleMeters = shuttleDistanceMeters(band);
  return {
    ageBand: band,
    shuttleMeters,
    startKmh: startKmh(band, competitionLevel),
    restSeconds: 10,
    sessionsPerWeek: band === 'child' || band === 'masters' ? 1 : 2,
    stages: buildStages(band, competitionLevel),
    notes: [
      `Cones ${shuttleMeters} m apart. That is one shuttle.`,
      'Run out on the first beep, back on the next. Two shuttles, then 10 s rest.',
      'Speed rises each level. Stop when you miss the line twice — or tap I’m out.',
      'Score = total metres. That is the soccer-standard intermittent endurance number.',
    ],
  };
}

export function metersForCompletedShuttles(
  shuttleMeters: number,
  completedShuttles: number,
): number {
  return completedShuttles * shuttleMeters;
}
