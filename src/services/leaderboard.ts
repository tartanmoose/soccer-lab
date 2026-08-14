import { summarizeJuggleLogs } from '../modules/skills/juggling';
import { formatTimeMs } from '../utils/units';
import {
  getAgilityBests,
  getEnduranceBests,
  getPersonalBests,
  listAthletes,
  listJuggleLogs,
} from './repository';

export type BoardRow = {
  athleteId: string;
  name: string;
  sprintMs: number | null;
  sprintLabel: string;
  codMs: number | null;
  juggleBalls: number;
  enduranceM: number | null;
  points: number;
};

function pickSprint(athleteId: string): { ms: number; label: string } | null {
  const pbs = getPersonalBests(athleteId);
  const prefer = [20, 10, 15, 30, 5];
  for (const d of prefer) {
    const hit = pbs.find((p) => p.distanceMeters === d);
    if (hit) return { ms: hit.bestMs, label: `${d} m ${formatTimeMs(hit.bestMs)}` };
  }
  if (pbs[0]) {
    return {
      ms: pbs[0].bestMs,
      label: `${pbs[0].distanceMeters} m ${formatTimeMs(pbs[0].bestMs)}`,
    };
  }
  return null;
}

function rankPoints(values: Array<number | null>, higherWins: boolean): number[] {
  const scored = values.map((v, i) => ({ v, i }));
  scored.sort((a, b) => {
    if (a.v == null && b.v == null) return 0;
    if (a.v == null) return 1;
    if (b.v == null) return -1;
    return higherWins ? b.v - a.v : a.v - b.v;
  });
  const pts = values.map(() => 0);
  const n = values.filter((v) => v != null).length;
  let place = 0;
  scored.forEach((row) => {
    if (row.v == null) return;
    pts[row.i] = n - place;
    place += 1;
  });
  return pts;
}

export function buildLeaderboard(): BoardRow[] {
  const athletes = listAthletes();
  const raw = athletes.map((a) => {
    const sprint = pickSprint(a.id);
    const agility = getAgilityBests(a.id);
    const codTimes = agility.map((x) => x.bestMs);
    const codMs = codTimes.length ? Math.min(...codTimes) : null;
    const juggle = summarizeJuggleLogs(listJuggleLogs(a.id));
    const endu = getEnduranceBests(a.id);
    return {
      athleteId: a.id,
      name: a.name,
      sprintMs: sprint?.ms ?? null,
      sprintLabel: sprint?.label ?? '—',
      codMs,
      juggleBalls: juggle.totalBalls,
      enduranceM: endu?.bestMeters ?? null,
    };
  });

  const sprintPts = rankPoints(
    raw.map((r) => r.sprintMs),
    false,
  );
  const codPts = rankPoints(
    raw.map((r) => r.codMs),
    false,
  );
  const jugglePts = rankPoints(
    raw.map((r) => (r.juggleBalls > 0 ? r.juggleBalls : null)),
    true,
  );
  const enduPts = rankPoints(
    raw.map((r) => r.enduranceM),
    true,
  );

  return raw
    .map((r, i) => ({
      ...r,
      points: sprintPts[i] + codPts[i] + jugglePts[i] + enduPts[i],
    }))
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
}
