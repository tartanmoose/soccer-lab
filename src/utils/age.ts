import type { AgeBand, CompetitionLevel } from '../types/models';

export function ageFromBirthDate(birthDate: string, onDate = new Date()): number {
  const birth = new Date(birthDate + 'T00:00:00');
  let age = onDate.getFullYear() - birth.getFullYear();
  const monthDiff = onDate.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && onDate.getDate() < birth.getDate())) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function ageBandFromAge(age: number): AgeBand {
  if (age < 12) return 'child';
  if (age < 15) return 'youth';
  if (age < 18) return 'teen';
  if (age < 40) return 'adult';
  return 'masters';
}

export function ageBandLabel(band: AgeBand): string {
  switch (band) {
    case 'child':
      return 'Kids (under 12)';
    case 'youth':
      return 'Youth (12–14)';
    case 'teen':
      return 'Teen (15–17)';
    case 'adult':
      return 'Adult (18–39)';
    case 'masters':
      return 'Masters (40+)';
  }
}

export function competitionLevelLabel(level: CompetitionLevel): string {
  switch (level) {
    case 'support':
      return 'Support / fun';
    case 'recreational':
      return 'Recreational';
    case 'club':
      return 'Club';
    case 'academy':
      return 'Academy';
    case 'high_performance':
      return 'High performance';
  }
}

export const COMPETITION_LEVELS: CompetitionLevel[] = [
  'support',
  'recreational',
  'club',
  'academy',
  'high_performance',
];
