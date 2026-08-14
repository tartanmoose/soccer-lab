import type { AgeBand, CompetitionLevel, SprintPrescription } from '../../types/models';
import { ageBandFromAge, ageFromBirthDate } from '../../utils/age';

/** Timed portion of a 5-0-5: 5 m to the turn + 5 m back. */
export const COD_TIMED_METERS = 10;
export const COD_LEFT = '505 · Left turn';
export const COD_RIGHT = '505 · Right turn';

export function prescribe505(
  birthDate: string,
  competitionLevel: CompetitionLevel,
): SprintPrescription {
  const age = ageFromBirthDate(birthDate);
  const band = ageBandFromAge(age);
  const eachSide = repsEachSide(band, competitionLevel);
  const rest = restSeconds(band);

  const blocks = [
    {
      distanceMeters: COD_TIMED_METERS,
      reps: eachSide,
      restSeconds: rest,
      label: COD_LEFT,
    },
    {
      distanceMeters: COD_TIMED_METERS,
      reps: eachSide,
      restSeconds: rest,
      label: COD_RIGHT,
    },
  ];

  return {
    ageBand: band,
    sessionsPerWeek: band === 'child' || band === 'masters' ? 1 : 2,
    blocks,
    totalReps: eachSide * 2,
    notes: [
      'Time only the 5 m into the turn and 5 m back (not the 10 m run-in).',
      'Plant the outside foot on the turn line — test both legs.',
      'Full recovery between reps. Stop if the plant looks messy.',
    ],
  };
}

function repsEachSide(band: AgeBand, level: CompetitionLevel): number {
  const base: Record<AgeBand, number> = {
    child: 2,
    youth: 2,
    teen: 3,
    adult: 3,
    masters: 2,
  };
  let n = base[band];
  if (level === 'support') n = Math.max(2, n - 1);
  if (level === 'high_performance' && (band === 'teen' || band === 'adult')) n += 1;
  return n;
}

function restSeconds(band: AgeBand): number {
  switch (band) {
    case 'child':
      return 75;
    case 'youth':
      return 90;
    case 'masters':
      return 110;
    default:
      return 100;
  }
}
