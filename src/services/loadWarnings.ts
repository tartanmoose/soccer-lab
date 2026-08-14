import type { LoadWarning, TrainingSession } from '../types/models';
import { getRecentSprintSessions } from './repository';

function hoursBetween(aIso: string, bIso: string): number {
  return Math.abs(new Date(aIso).getTime() - new Date(bIso).getTime()) / (1000 * 60 * 60);
}

export function getSprintLoadWarnings(athleteId: string): LoadWarning[] {
  const warnings: LoadWarning[] = [];
  const recent = getRecentSprintSessions(athleteId, 14);
  const now = new Date().toISOString();

  if (recent.length > 0) {
    const last = recent[0];
    const hours = hoursBetween(last.startedAt, now);
    if (hours < 36) {
      warnings.push({
        severity: 'danger',
        title: 'Speed day too soon',
        message: `Last sprint session was about ${Math.round(hours)} hours ago. Aim for 48+ hours between hard speed sessions to reduce injury risk.`,
      });
    } else if (hours < 48) {
      warnings.push({
        severity: 'warning',
        title: 'Recovery still in progress',
        message: `Last sprint session was about ${Math.round(hours)} hours ago. Prefer waiting closer to 48 hours if legs feel heavy or sore.`,
      });
    }
  }

  const last7 = recent.filter((s) => hoursBetween(s.startedAt, now) <= 24 * 7);
  if (last7.length >= 3) {
    warnings.push({
      severity: 'warning',
      title: 'High weekly sprint load',
      message: `You already completed ${last7.length} sprint sessions in the last 7 days. Consider a lighter session or rest day.`,
    });
  }

  if (recent.length === 0) {
    warnings.push({
      severity: 'info',
      title: 'First or return session',
      message:
        'Ease into the first few reps. Use the warm-up checklist fully, especially if returning from a break or any niggle.',
    });
  }

  if (hasBackToBack(recent)) {
    warnings.push({
      severity: 'warning',
      title: 'Back-to-back speed work',
      message:
        'Recent sessions were close together. Keep volume on the lower end and stop if form or times fall off.',
    });
  }

  return warnings;
}

function hasBackToBack(sessions: TrainingSession[]): boolean {
  if (sessions.length < 2) return false;
  return hoursBetween(sessions[0].startedAt, sessions[1].startedAt) < 36;
}
