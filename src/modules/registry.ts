import type { TrainingModuleMeta } from '../types/models';

/** Modular registry — add new training sections here later. */
export const TRAINING_MODULES: TrainingModuleMeta[] = [
  {
    id: 'sprint',
    name: 'Sprint Speed',
    description: 'High-intensity short sprints with rest. Track times and improve over weeks.',
    available: true,
    icon: '⚡',
  },
  {
    id: 'agility',
    name: 'Agility / COD',
    description: '5-0-5 change-of-direction test — the single best park drill to track turns.',
    available: true,
    icon: '🔀',
  },
  {
    id: 'endurance',
    name: 'Endurance',
    description: 'Yo-Yo shuttle — the soccer-standard stop-start endurance test.',
    available: true,
    icon: '🫀',
  },
  {
    id: 'skills',
    name: 'Ball Skills',
    description: 'Daily juggling challenge plus room for more technical work later.',
    available: true,
    icon: '⚽',
  },
];
