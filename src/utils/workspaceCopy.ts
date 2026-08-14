import type { WorkspaceKind } from '../types/models';

export const WORKSPACE_KINDS: WorkspaceKind[] = ['solo', 'family', 'club'];

export function workspaceKindLabel(kind: WorkspaceKind): string {
  switch (kind) {
    case 'solo':
      return 'Solo athlete';
    case 'family':
      return 'Family / household';
    case 'club':
      return 'Club / squad';
  }
}

export function workspaceKindHelp(kind: WorkspaceKind): string {
  switch (kind) {
    case 'solo':
      return 'One player (or you training yourself). Copy stays singular.';
    case 'family':
      return 'A household — parent, child, siblings. Profiles share one device.';
    case 'club':
      return 'A small squad or training group. Profiles are players you coach.';
  }
}

export function athletesHeading(kind: WorkspaceKind): string {
  switch (kind) {
    case 'solo':
      return 'Athlete';
    case 'family':
      return 'Household';
    case 'club':
      return 'Squad';
  }
}

export function athletesSubtitle(kind: WorkspaceKind): string {
  switch (kind) {
    case 'solo':
      return 'Your profile lives on this device. Add only yourself unless you also train with someone else here.';
    case 'family':
      return 'People in this household. Each person has their own plan, times, and rewards.';
    case 'club':
      return 'Players in this group. Each player has their own plan, times, and rewards.';
  }
}

export function athletesEmpty(kind: WorkspaceKind): string {
  switch (kind) {
    case 'solo':
      return 'Add your athlete profile to start logging sessions.';
    case 'family':
      return 'Add household members — yourself, your child, anyone else who will train.';
    case 'club':
      return 'Add the first player in this squad.';
  }
}

export function addAthleteLabel(kind: WorkspaceKind): string {
  switch (kind) {
    case 'solo':
      return 'Add athlete';
    case 'family':
      return 'Add household member';
    case 'club':
      return 'Add player';
  }
}

export function manageAthletesLabel(kind: WorkspaceKind, hasAny: boolean): string {
  if (!hasAny) return addAthleteLabel(kind);
  switch (kind) {
    case 'solo':
      return 'Manage athlete';
    case 'family':
      return 'Manage household';
    case 'club':
      return 'Manage squad';
  }
}

export function homeTagline(kind: WorkspaceKind): string {
  switch (kind) {
    case 'solo':
      return 'Your personal training lab. Short sessions, honest times, visible progress.';
    case 'family':
      return 'A household training lab. Short sessions, honest times, visible progress.';
    case 'club':
      return 'A small-squad training lab. Short sessions, honest times, visible progress.';
  }
}

export function navAthletesLabel(kind: WorkspaceKind): string {
  switch (kind) {
    case 'solo':
      return 'Athlete';
    case 'family':
      return 'Household';
    case 'club':
      return 'Squad';
  }
}
