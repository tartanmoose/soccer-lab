import type {
  AgeBand,
  CompetitionLevel,
  SprintBlock,
  SprintPrescription,
} from '../../types/models';
import { ageBandFromAge, ageFromBirthDate } from '../../utils/age';

function scaleReps(base: number, level: CompetitionLevel): number {
  switch (level) {
    case 'support':
      return Math.max(3, Math.round(base * 0.7));
    case 'recreational':
      return Math.max(4, Math.round(base * 0.85));
    case 'club':
      return base;
    case 'academy':
      return Math.round(base * 1.1);
    case 'high_performance':
      return Math.round(base * 1.2);
  }
}

function block(
  distanceMeters: number,
  reps: number,
  restSeconds: number,
  label: string,
): SprintBlock {
  return { distanceMeters, reps, restSeconds, label };
}

function baseForBand(band: AgeBand): Omit<SprintPrescription, 'totalReps'> {
  switch (band) {
    case 'child':
      return {
        ageBand: band,
        sessionsPerWeek: 1,
        blocks: [
          block(5, 4, 60, 'Acceleration 5 m'),
          block(10, 3, 75, 'Acceleration 10 m'),
        ],
        notes: [
          'Keep it playful and technical.',
          'Full recovery between sprints — quality over quantity.',
          'Stop if form breaks down.',
        ],
      };
    case 'youth':
      return {
        ageBand: band,
        sessionsPerWeek: 2,
        blocks: [
          block(10, 4, 75, 'Acceleration 10 m'),
          block(15, 3, 90, 'Speed 15 m'),
        ],
        notes: [
          'Focus on first steps and posture.',
          '1–2 sessions per week is enough at this age.',
          'Leave 48 hours between hard speed days.',
        ],
      };
    case 'teen':
      return {
        ageBand: band,
        sessionsPerWeek: 2,
        blocks: [
          block(10, 4, 90, 'Acceleration 10 m'),
          block(20, 3, 120, 'Speed 20 m'),
          block(30, 2, 150, 'Max velocity 30 m'),
        ],
        notes: [
          'Introduce true max-velocity carefully.',
          'Walk back or full rest between reps.',
          'Hamstring warm-up is essential.',
        ],
      };
    case 'adult':
      return {
        ageBand: band,
        sessionsPerWeek: 2,
        blocks: [
          block(10, 4, 90, 'Acceleration 10 m'),
          block(20, 4, 120, 'Speed 20 m'),
          block(30, 3, 150, 'Max velocity 30 m'),
        ],
        notes: [
          'Quality sprints only — stop if times drop sharply.',
          'Aim for 48+ hours between speed sessions.',
          'Deload every 4th week (fewer reps).',
        ],
      };
    case 'masters':
      return {
        ageBand: band,
        sessionsPerWeek: 1,
        blocks: [
          block(10, 4, 100, 'Acceleration 10 m'),
          block(15, 3, 120, 'Speed 15 m'),
          block(20, 2, 140, 'Speed 20 m'),
        ],
        notes: [
          'Longer warm-up; shorter top-end distances.',
          'Prioritize surface, footwear, and gradual progression.',
          '1–2 sessions weekly max.',
        ],
      };
  }
}

export function prescribeSprintSession(
  birthDate: string,
  competitionLevel: CompetitionLevel,
): SprintPrescription {
  const age = ageFromBirthDate(birthDate);
  const band = ageBandFromAge(age);
  const base = baseForBand(band);

  // Support / fun adults (e.g. parent joining) stay lighter
  let sessionsPerWeek = base.sessionsPerWeek;
  if (competitionLevel === 'support') {
    sessionsPerWeek = 1;
  } else if (competitionLevel === 'high_performance' && (band === 'teen' || band === 'adult')) {
    sessionsPerWeek = Math.min(3, base.sessionsPerWeek + 1);
  }

  const blocks = base.blocks.map((b) => ({
    ...b,
    reps: scaleReps(b.reps, competitionLevel),
  }));

  const totalReps = blocks.reduce((sum, b) => sum + b.reps, 0);

  return {
    ...base,
    sessionsPerWeek,
    blocks,
    totalReps,
  };
}

export const SPRINT_WARMUP_CHECKLIST = [
  { id: 'jog', label: 'Light jog or skip (3–5 min)' },
  { id: 'mobility', label: 'Hip / ankle mobility + leg swings' },
  { id: 'activation', label: 'Glute bridge or mini-band activation' },
  { id: 'a_skips', label: 'A-skips / high knees (2 × 15 m)' },
  { id: 'buildups', label: '2–3 progressive build-up runs (50–80%)' },
  { id: 'ready', label: 'Feel warm, loose, and ready to sprint' },
] as const;

export function flattenPrescriptionReps(prescription: SprintPrescription): Array<{
  distanceMeters: number;
  restSeconds: number;
  blockLabel: string;
  repInBlock: number;
  globalIndex: number;
}> {
  const out: Array<{
    distanceMeters: number;
    restSeconds: number;
    blockLabel: string;
    repInBlock: number;
    globalIndex: number;
  }> = [];
  let globalIndex = 0;
  for (const blockItem of prescription.blocks) {
    for (let i = 0; i < blockItem.reps; i++) {
      out.push({
        distanceMeters: blockItem.distanceMeters,
        restSeconds: blockItem.restSeconds,
        blockLabel: blockItem.label,
        repInBlock: i + 1,
        globalIndex,
      });
      globalIndex += 1;
    }
  }
  return out;
}
