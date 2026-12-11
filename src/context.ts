import { createContext, useContext } from 'react';
import type { Data, Day, FocusSubject, Settings, Tab } from './model';
import type { HelpTopic } from './Help';

export type Route =
  | { name: 'task'; id?: string; kind?: 'task' | 'appointment'; date?: Day; thoughtId?: string }
  | { name: 'routine'; id: string; date?: Day }
  | { name: 'routineEdit'; id?: string }
  | { name: 'help'; topic: HelpTopic }
  | { name: 'thought'; id: string }
  | { name: 'journal' | 'settings' | 'verses' | 'onboarding' | 'calendar' | 'meadow' | 'customize' | 'notices' };

export type ReminderStatus = 'ok' | 'denied' | 'unsupported' | 'error';

export type AppContext = {
  data: Data;
  today: Day;
  now: Date;
  calendarDay: Day;
  setCalendarDay: (day: Day) => void;
  calendarMode: 'day' | 'week';
  setCalendarMode: (mode: 'day' | 'week') => void;
  update: (change: (previous: Data) => Data) => void;
  changeSettings: (patch: Partial<Settings>) => void;
  reset: () => Promise<void>;
  selectTab: (tab: Tab) => void;
  open: (route: Route) => void;
  back: () => void;
  startFocus: (target: string | FocusSubject | null, minutes?: number) => void;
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
