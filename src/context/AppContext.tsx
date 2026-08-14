import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { Athlete, WorkspaceKind } from '../types/models';
import {
  getActiveAthleteId,
  getWorkspaceKind,
  getWorkspaceName,
  isWorkspaceKindChosen,
  listAthletes,
  setActiveAthleteId as persistActive,
  setWorkspaceKind as persistWorkspaceKind,
} from '../services/repository';

type AppContextValue = {
  athletes: Athlete[];
  activeAthlete: Athlete | null;
  workspaceKind: WorkspaceKind;
  workspaceKindChosen: boolean;
  workspaceName: string;
  refresh: () => void;
  setActiveAthleteId: (id: string) => void;
  setWorkspaceKind: (kind: WorkspaceKind, name?: string) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tick, setTick] = useState(0);
  const [workspaceKind, setWorkspaceKindState] = useState<WorkspaceKind>(() => getWorkspaceKind());
  const [workspaceKindChosen, setWorkspaceKindChosen] = useState(() => isWorkspaceKindChosen());
  const [workspaceName, setWorkspaceNameState] = useState(() => getWorkspaceName());

  const refresh = useCallback(() => {
    setTick((t) => t + 1);
    setWorkspaceKindState(getWorkspaceKind());
    setWorkspaceKindChosen(isWorkspaceKindChosen());
    setWorkspaceNameState(getWorkspaceName());
  }, []);

  const athletes = useMemo(() => {
    void tick;
    return listAthletes();
  }, [tick]);

  const activeId = useMemo(() => {
    void tick;
    const stored = getActiveAthleteId();
    if (stored && athletes.some((a) => a.id === stored)) return stored;
    return athletes[0]?.id ?? null;
  }, [tick, athletes]);

  const activeAthlete = useMemo(
    () => athletes.find((a) => a.id === activeId) ?? null,
    [athletes, activeId],
  );

  const setActiveAthleteId = useCallback(
    (id: string) => {
      persistActive(id);
      refresh();
    },
    [refresh],
  );

  const setWorkspaceKind = useCallback((kind: WorkspaceKind, name?: string) => {
    persistWorkspaceKind(kind, name);
    setWorkspaceKindState(kind);
    setWorkspaceKindChosen(true);
    if (typeof name === 'string') setWorkspaceNameState(name.trim());
  }, []);

  const value = useMemo(
    () => ({
      athletes,
      activeAthlete,
      workspaceKind,
      workspaceKindChosen,
      workspaceName,
      refresh,
      setActiveAthleteId,
      setWorkspaceKind,
    }),
    [
      athletes,
      activeAthlete,
      workspaceKind,
      workspaceKindChosen,
      workspaceName,
      refresh,
      setActiveAthleteId,
      setWorkspaceKind,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
