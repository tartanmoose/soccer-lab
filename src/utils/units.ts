import type { UnitSystem } from '../types/models';

const METERS_TO_FEET = 3.280839895;

export const FIXED_DISTANCES_METERS = [5, 10, 15, 20, 30] as const;
export const EXTRA_DISTANCES_METERS = [25, 40, 50] as const;

export function metersToDisplay(meters: number, units: UnitSystem): number {
  if (units === 'imperial') {
    return Math.round(meters * METERS_TO_FEET * 10) / 10;
  }
  return meters;
}

export function formatDistance(meters: number, units: UnitSystem): string {
  if (units === 'imperial') {
    return `${metersToDisplay(meters, units)} ft`;
  }
  return `${meters} m`;
}

export function distanceUnitLabel(units: UnitSystem): string {
  return units === 'imperial' ? 'ft' : 'm';
}

export function formatTimeMs(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '—';
  const totalSeconds = ms / 1000;
  if (totalSeconds < 60) {
    return totalSeconds.toFixed(2) + 's';
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - minutes * 60;
  return `${minutes}:${seconds.toFixed(2).padStart(5, '0')}`;
}

export function parseTimeInputToMs(input: string): number | null {
  const trimmed = input.trim().replace(',', '.');
  if (!trimmed) return null;
  if (trimmed.includes(':')) {
    const [m, s] = trimmed.split(':');
    const minutes = Number(m);
    const seconds = Number(s);
    if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) return null;
    return Math.round((minutes * 60 + seconds) * 1000);
  }
  const seconds = Number(trimmed);
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  return Math.round(seconds * 1000);
}

export function msToSpeedMps(distanceMeters: number, timeMs: number): number {
  if (timeMs <= 0) return 0;
  return distanceMeters / (timeMs / 1000);
}

export function parseDistanceToMeters(input: string, units: UnitSystem): number | null {
  const trimmed = input.trim().replace(',', '.');
  if (!trimmed) return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value <= 0) return null;
  if (units === 'imperial') {
    return Math.round((value / METERS_TO_FEET) * 100) / 100;
  }
  return Math.round(value * 100) / 100;
}
