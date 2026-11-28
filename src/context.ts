import { createContext, useContext } from 'react';
import type { Data, Day, Settings, Tab } from './model';

export type Route =
  | { name: 'task'; id?: string; kind?: 'task' | 'appointment'; date?: Day }
  | { name: 'routine'; id: string; date?: Day }
  | { name: 'routineEdit'; id?: string }
  | { name: 'review' | 'settings' | 'verses' | 'onboarding' | 'capture' | 'calendar' | 'meadow' };

export type ReminderStatus = 'ok' | 'denied' | 'unsupported' | 'error';

export type AppContext = {
  data: Data;
  today: Day;
  now: Date;
  calendarDay: Day;
  setCalendarDay: (day: Day) => void;
  update: (change: (previous: Data) => Data) => void;
  changeSettings: (patch: Partial<Settings>) => void;
  reset: () => Promise<void>;
  selectTab: (tab: Tab) => void;
  open: (route: Route) => void;
  back: () => void;
  startFocus: (taskId: string | null, minutes?: number) => void;
  toast: (message: string) => void;
  welcome: boolean;
  dismissWelcome: () => void;
  reminderStatus: ReminderStatus;
  enableReminders: (enabled: boolean) => Promise<void>;
};

export const AppStateContext = createContext<AppContext | null>(null);

export function useApp() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error('Die App wurde noch nicht initialisiert.');
  return context;
}
