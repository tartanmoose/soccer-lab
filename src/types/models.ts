export type UnitSystem = 'metric' | 'imperial';

export type CompetitionLevel =
  | 'support'
  | 'recreational'
  | 'club'
  | 'academy'
  | 'high_performance';

export type AgeBand = 'child' | 'youth' | 'teen' | 'adult' | 'masters';

export type SessionSource = 'live' | 'manual';

export type ModuleId = 'sprint' | 'agility' | 'endurance' | 'skills';

/** How this workspace is used — drives copy, not permissions (yet). */
export type WorkspaceKind = 'solo' | 'family' | 'club';

/**
 * Ready for multi-user later: every record can carry an optional ownerUserId.
 * Personal mode uses a single local workspace (ownerUserId = null / "local").
 */
export interface Athlete {
  id: string;
  ownerUserId: string | null;
  name: string;
  birthDate: string;
  competitionLevel: CompetitionLevel;
  preferredUnits: UnitSystem;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SprintBlock {
  distanceMeters: number;
  reps: number;
  restSeconds: number;
  label: string;
}

export interface SprintPrescription {
  ageBand: AgeBand;
  sessionsPerWeek: number;
  blocks: SprintBlock[];
  notes: string[];
  totalReps: number;
}

export interface TrainingSession {
  id: string;
  ownerUserId: string | null;
  athleteId: string;
  moduleId: ModuleId;
  startedAt: string;
  completedAt: string | null;
  source: SessionSource;
  notes: string;
  prescriptionJson: string | null;
  warmupCompleted: boolean;
}

export interface SprintRep {
  id: string;
  sessionId: string;
  distanceMeters: number;
  timeMs: number;
  repIndex: number;
  blockLabel: string;
  discarded: boolean;
  createdAt: string;
}

export interface JuggleLog {
  id: string;
  athleteId: string;
  date: string; // YYYY-MM-DD local
  bestStreak: number;
  totalTouches: number;
  targetStreak: number;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoadWarning {
  severity: 'info' | 'warning' | 'danger';
  title: string;
  message: string;
}

export interface TrainingModuleMeta {
  id: ModuleId;
  name: string;
  description: string;
  available: boolean;
  icon: string;
}

/** Local personal workspace — becomes per-account cloud data later. */
/** athleteId -> rewardId -> first unlock ISO timestamp */
export type RewardUnlockMap = Record<string, Record<string, string>>;

export interface WorkspaceSnapshot {
  version: number;
  /** null = personal/local only */
  ownerUserId: string | null;
  workspaceKind: WorkspaceKind;
  workspaceKindChosen: boolean;
  workspaceName: string;
  athletes: Athlete[];
  sessions: TrainingSession[];
  reps: SprintRep[];
  juggleLogs: JuggleLog[];
  activeAthleteId: string | null;
  rewardUnlocks: RewardUnlockMap;
  updatedAt: string;
}
