import { emptyWorkspace, loadWorkspace, saveWorkspace } from '../data/localStore';
import type {
  Athlete,
  CompetitionLevel,
  JuggleLog,
  ModuleId,
  SessionSource,
  SprintPrescription,
  SprintRep,
  TrainingSession,
  UnitSystem,
  WorkspaceKind,
  WorkspaceSnapshot,
} from '../types/models';
import { createId } from '../utils/id';

/** Personal mode: no cloud account. Multi-user later attaches ownerUserId. */
const LOCAL_OWNER: string | null = null;

function read(): WorkspaceSnapshot {
  return loadWorkspace();
}

function write(ws: WorkspaceSnapshot): void {
  saveWorkspace(ws);
}

// —— Athletes ——

export function listAthletes(): Athlete[] {
  return [...read().athletes].sort((a, b) => a.name.localeCompare(b.name));
}

export function getAthlete(id: string): Athlete | null {
  return read().athletes.find((a) => a.id === id) ?? null;
}

export function getActiveAthleteId(): string | null {
  return read().activeAthleteId;
}

export function setActiveAthleteId(id: string | null): void {
  const ws = read();
  ws.activeAthleteId = id;
  write(ws);
}

export function createAthlete(input: {
  name: string;
  birthDate: string;
  competitionLevel: CompetitionLevel;
  preferredUnits?: UnitSystem;
  notes?: string;
}): Athlete {
  const ws = read();
  if (!Array.isArray(ws.athletes)) ws.athletes = [];
  const now = new Date().toISOString();
  const athlete: Athlete = {
    id: createId(),
    ownerUserId: LOCAL_OWNER,
    name: input.name.trim(),
    birthDate: input.birthDate,
    competitionLevel: input.competitionLevel,
    preferredUnits: input.preferredUnits ?? 'metric',
    notes: input.notes?.trim() ?? '',
    createdAt: now,
    updatedAt: now,
  };
  ws.athletes = [...ws.athletes, athlete];
  if (!ws.activeAthleteId) ws.activeAthleteId = athlete.id;
  write(ws);
  return athlete;
}

export function updateAthlete(
  id: string,
  patch: Partial<Pick<Athlete, 'name' | 'birthDate' | 'competitionLevel' | 'preferredUnits' | 'notes'>>,
): void {
  const ws = read();
  const idx = ws.athletes.findIndex((a) => a.id === id);
  if (idx < 0) throw new Error('Athlete not found');
  const existing = ws.athletes[idx];
  ws.athletes[idx] = {
    ...existing,
    name: patch.name?.trim() ?? existing.name,
    birthDate: patch.birthDate ?? existing.birthDate,
    competitionLevel: patch.competitionLevel ?? existing.competitionLevel,
    preferredUnits: patch.preferredUnits ?? existing.preferredUnits,
    notes: patch.notes ?? existing.notes,
    updatedAt: new Date().toISOString(),
  };
  write(ws);
}

export function deleteAthlete(id: string): void {
  const ws = read();
  const sessionIds = new Set(ws.sessions.filter((s) => s.athleteId === id).map((s) => s.id));
  ws.athletes = ws.athletes.filter((a) => a.id !== id);
  ws.sessions = ws.sessions.filter((s) => s.athleteId !== id);
  ws.reps = ws.reps.filter((r) => !sessionIds.has(r.sessionId));
  if (ws.activeAthleteId === id) {
    ws.activeAthleteId = ws.athletes[0]?.id ?? null;
  }
  write(ws);
}

// —— Sessions & reps ——

export function createSession(input: {
  athleteId: string;
  moduleId: ModuleId;
  source: SessionSource;
  startedAt?: string;
  prescription?: SprintPrescription | null;
  notes?: string;
  warmupCompleted?: boolean;
}): TrainingSession {
  const ws = read();
  const session: TrainingSession = {
    id: createId(),
    ownerUserId: LOCAL_OWNER,
    athleteId: input.athleteId,
    moduleId: input.moduleId,
    startedAt: input.startedAt ?? new Date().toISOString(),
    completedAt: null,
    source: input.source,
    notes: input.notes ?? '',
    prescriptionJson: input.prescription ? JSON.stringify(input.prescription) : null,
    warmupCompleted: !!input.warmupCompleted,
  };
  ws.sessions.push(session);
  write(ws);
  return session;
}

export function completeSession(sessionId: string, notes?: string): void {
  const ws = read();
  const s = ws.sessions.find((x) => x.id === sessionId);
  if (!s) return;
  s.completedAt = new Date().toISOString();
  if (notes != null) s.notes = notes;
  write(ws);
}

export function setWarmupCompleted(sessionId: string, completed: boolean): void {
  const ws = read();
  const s = ws.sessions.find((x) => x.id === sessionId);
  if (!s) return;
  s.warmupCompleted = completed;
  write(ws);
}

export function addSprintRep(input: {
  sessionId: string;
  distanceMeters: number;
  timeMs: number;
  repIndex: number;
  blockLabel?: string;
}): SprintRep {
  const ws = read();
  const rep: SprintRep = {
    id: createId(),
    sessionId: input.sessionId,
    distanceMeters: input.distanceMeters,
    timeMs: input.timeMs,
    repIndex: input.repIndex,
    blockLabel: input.blockLabel ?? '',
    discarded: false,
    createdAt: new Date().toISOString(),
  };
  ws.reps.push(rep);
  write(ws);
  return rep;
}

export function deleteSession(sessionId: string): void {
  const ws = read();
  ws.sessions = ws.sessions.filter((s) => s.id !== sessionId);
  ws.reps = ws.reps.filter((r) => r.sessionId !== sessionId);
  write(ws);
}

export function deleteSprintRep(repId: string): void {
  const ws = read();
  ws.reps = ws.reps.filter((r) => r.id !== repId);
  write(ws);
}

export function countActiveReps(sessionId: string): number {
  return read().reps.filter((r) => r.sessionId === sessionId && !r.discarded).length;
}

export function listSessionsForAthlete(athleteId: string): TrainingSession[] {
  return read()
    .sessions.filter((s) => s.athleteId === athleteId && s.completedAt != null)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function getSession(sessionId: string): TrainingSession | null {
  return read().sessions.find((s) => s.id === sessionId) ?? null;
}

export function listRepsForSession(sessionId: string): SprintRep[] {
  return read()
    .reps.filter((r) => r.sessionId === sessionId && !r.discarded)
    .sort((a, b) => a.repIndex - b.repIndex);
}

export function getRecentSprintSessions(athleteId: string, withinDays: number): TrainingSession[] {
  const since = new Date();
  since.setDate(since.getDate() - withinDays);
  const sinceIso = since.toISOString();
  return read()
    .sessions.filter(
      (s) =>
        s.athleteId === athleteId &&
        s.moduleId === 'sprint' &&
        s.completedAt != null &&
        s.startedAt >= sinceIso,
    )
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function getDistanceTrends(
  athleteId: string,
  distanceMeters: number,
): Array<{ date: string; sessionId: string; avgMs: number; bestMs: number; repCount: number }> {
  const ws = read();
  const sessions = ws.sessions
    .filter((s) => s.athleteId === athleteId && s.moduleId === 'sprint' && s.completedAt != null)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt));

  const out: Array<{
    date: string;
    sessionId: string;
    avgMs: number;
    bestMs: number;
    repCount: number;
  }> = [];

  for (const s of sessions) {
    const reps = ws.reps.filter(
      (r) =>
        r.sessionId === s.id &&
        !r.discarded &&
        r.distanceMeters === distanceMeters &&
        r.timeMs > 0,
    );
    if (reps.length === 0) continue;
    const times = reps.map((r) => r.timeMs);
    out.push({
      date: s.startedAt,
      sessionId: s.id,
      avgMs: times.reduce((a, b) => a + b, 0) / times.length,
      bestMs: Math.min(...times),
      repCount: reps.length,
    });
  }
  return out;
}

export function getPersonalBests(athleteId: string): Array<{
  distanceMeters: number;
  bestMs: number;
  date: string;
  repCount: number;
}> {
  const ws = read();
  const completedIds = new Set(
    ws.sessions
      .filter((s) => s.athleteId === athleteId && s.completedAt != null)
      .map((s) => s.id),
  );
  const byDistance = new Map<number, SprintRep[]>();
  for (const r of ws.reps) {
    if (!completedIds.has(r.sessionId) || r.discarded || r.timeMs <= 0) continue;
    const list = byDistance.get(r.distanceMeters) ?? [];
    list.push(r);
    byDistance.set(r.distanceMeters, list);
  }

  const results: Array<{
    distanceMeters: number;
    bestMs: number;
    date: string;
    repCount: number;
  }> = [];

  for (const [distanceMeters, reps] of [...byDistance.entries()].sort((a, b) => a[0] - b[0])) {
    const best = [...reps].sort((a, b) => a.timeMs - b.timeMs)[0];
    const session = ws.sessions.find((s) => s.id === best.sessionId);
    results.push({
      distanceMeters,
      bestMs: best.timeMs,
      date: session?.startedAt ?? best.createdAt,
      repCount: reps.length,
    });
  }
  return results;
}

export function saveManualSession(input: {
  athleteId: string;
  startedAt: string;
  notes?: string;
  warmupCompleted?: boolean;
  moduleId?: ModuleId;
  prescription?: SprintPrescription | null;
  reps: Array<{ distanceMeters: number; timeMs: number; blockLabel?: string }>;
}): string {
  const session = createSession({
    athleteId: input.athleteId,
    moduleId: input.moduleId ?? 'sprint',
    source: 'manual',
    startedAt: input.startedAt,
    prescription: input.prescription ?? null,
    notes: input.notes,
    warmupCompleted: input.warmupCompleted,
  });
  for (let i = 0; i < input.reps.length; i++) {
    const rep = input.reps[i];
    addSprintRep({
      sessionId: session.id,
      distanceMeters: rep.distanceMeters,
      timeMs: rep.timeMs,
      repIndex: i,
      blockLabel: rep.blockLabel,
    });
  }
  completeSession(session.id, input.notes);
  return session.id;
}

export function getAgilityBests(athleteId: string): Array<{
  side: string;
  bestMs: number;
  date: string;
  repCount: number;
}> {
  const ws = read();
  const completedIds = new Set(
    ws.sessions
      .filter((s) => s.athleteId === athleteId && s.moduleId === 'agility' && s.completedAt != null)
      .map((s) => s.id),
  );
  const bySide = new Map<string, SprintRep[]>();
  for (const r of ws.reps) {
    if (!completedIds.has(r.sessionId) || r.discarded || r.timeMs <= 0) continue;
    const key = r.blockLabel || '505';
    const list = bySide.get(key) ?? [];
    list.push(r);
    bySide.set(key, list);
  }
  const results: Array<{ side: string; bestMs: number; date: string; repCount: number }> = [];
  for (const [side, reps] of [...bySide.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const best = [...reps].sort((a, b) => a.timeMs - b.timeMs)[0];
    const session = ws.sessions.find((s) => s.id === best.sessionId);
    results.push({
      side,
      bestMs: best.timeMs,
      date: session?.startedAt ?? best.createdAt,
      repCount: reps.length,
    });
  }
  return results;
}

export function listEnduranceSessions(athleteId: string): Array<{
  sessionId: string;
  startedAt: string;
  notes: string;
  meters: number;
}> {
  const ws = read();
  return ws.sessions
    .filter(
      (s) => s.athleteId === athleteId && s.moduleId === 'endurance' && s.completedAt != null,
    )
    .map((s) => {
      const meters = ws.reps
        .filter((r) => r.sessionId === s.id && !r.discarded)
        .reduce((sum, r) => sum + r.distanceMeters, 0);
      return {
        sessionId: s.id,
        startedAt: s.startedAt,
        notes: s.notes,
        meters,
      };
    })
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function getEnduranceBests(athleteId: string): {
  bestMeters: number;
  date: string;
  sessions: number;
} | null {
  const ws = read();
  const sessions = ws.sessions.filter(
    (s) => s.athleteId === athleteId && s.moduleId === 'endurance' && s.completedAt != null,
  );
  if (sessions.length === 0) return null;
  let bestMeters = 0;
  let date = sessions[0].startedAt;
  for (const s of sessions) {
    const reps = ws.reps.filter((r) => r.sessionId === s.id && !r.discarded);
    const meters = reps.reduce((sum, r) => sum + r.distanceMeters, 0);
    if (meters > bestMeters) {
      bestMeters = meters;
      date = s.startedAt;
    }
  }
  return { bestMeters, date, sessions: sessions.length };
}

export function resetAllLocalData(): void {
  write(emptyWorkspace(LOCAL_OWNER));
}

// —— Workspace (admin) ——

export function getWorkspaceKind(): WorkspaceKind {
  return read().workspaceKind;
}

export function isWorkspaceKindChosen(): boolean {
  return read().workspaceKindChosen;
}

export function getWorkspaceName(): string {
  return read().workspaceName;
}

export function setWorkspaceKind(kind: WorkspaceKind, name?: string): void {
  const ws = read();
  ws.workspaceKind = kind;
  ws.workspaceKindChosen = true;
  if (typeof name === 'string') ws.workspaceName = name.trim();
  write(ws);
}

export function setWorkspaceName(name: string): void {
  const ws = read();
  ws.workspaceName = name.trim();
  write(ws);
}

// —— Ball skills / juggling ——

export function listJuggleLogs(athleteId: string): JuggleLog[] {
  return (read().juggleLogs ?? [])
    .filter((j) => j.athleteId === athleteId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getJuggleLog(athleteId: string, date: string): JuggleLog | null {
  return (
    read().juggleLogs.find((j) => j.athleteId === athleteId && j.date === date) ?? null
  );
}

export function upsertJuggleLog(input: {
  athleteId: string;
  date: string;
  bestStreak: number;
  totalTouches: number;
  targetStreak: number;
}): JuggleLog {
  const ws = read();
  const now = new Date().toISOString();
  const existing = ws.juggleLogs.find(
    (j) => j.athleteId === input.athleteId && j.date === input.date,
  );
  const completed = input.bestStreak >= input.targetStreak;
  if (existing) {
    existing.bestStreak = Math.max(0, Math.round(input.bestStreak));
    existing.totalTouches = Math.max(0, Math.round(input.totalTouches));
    existing.targetStreak = input.targetStreak;
    existing.completed = completed;
    existing.updatedAt = now;
    write(ws);
    return existing;
  }
  const log: JuggleLog = {
    id: createId(),
    athleteId: input.athleteId,
    date: input.date,
    bestStreak: Math.max(0, Math.round(input.bestStreak)),
    totalTouches: Math.max(0, Math.round(input.totalTouches)),
    targetStreak: input.targetStreak,
    completed,
    createdAt: now,
    updatedAt: now,
  };
  ws.juggleLogs.push(log);
  write(ws);
  return log;
}
