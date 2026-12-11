export type Day = string;
export type Tab = 'today' | 'tasks' | 'routines' | 'focus' | 'profile';

export type Step = { id: string; title: string; done: boolean };
export type Task = {
  id: string;
  kind: 'task' | 'appointment';
  title: string;
  due: Day | null;
  time: string | null;
  remind: boolean;
  lead: number | null;
  priority: Day | null;
  skippedOn: Day | null;
  done: boolean;
  completedOn?: Day | null;
  thoughtId?: string;
  steps: Step[];
};
export type Routine = {
  id: string;
  title: string;
  time: string | null;
  days: number[];
  remind: boolean;
  steps: { id: string; title: string }[];
  log: Record<Day, { checked: string[]; status?: 'skipped' | 'moved'; movedTo?: Day }>;
  extraDays: Day[];
};
export type Settings = {
  goals: string[];
  rhythm: string;
  start: string;
  end: string;
  workdays: number[];
  hurdles: string[];
  reminders: boolean;
  routineReminders: boolean;
  taskReminders: boolean;
  maxReminders: number;
  lead: number;
  quiet: boolean;
  quietStart: string;
  quietEnd: string;
  privateReminders: boolean;
  dailyReminder: boolean;
  dailyReminderTime: string;
  sound: boolean;
  font: 'normal' | 'large' | 'xl';
  contrast: boolean;
  reduceMotion: boolean;
  faith: boolean;
  goatName: string;
  fur: 'vanilla' | 'caramel' | 'grey' | 'cocoa';
  outfit: 'none' | 'scarf' | 'bow' | 'bandana' | 'sweater' | 'dungarees' | 'raincoat' | 'floral' | 'cape' | 'pirate' | 'cardigan' | 'gardenApron' | 'vest';
  backdrop: 'lavender' | 'mint' | 'peach' | 'sky' | 'butter' | 'rose';
  accessory: 'none' | 'flower' | 'crown' | 'glasses' | 'beret' | 'butterfly';
  goatExpression?: 'bright' | 'sleepy';
  goatFreckles?: boolean;
  accent: 'violet' | 'raspberry' | 'fern' | 'sunshine' | 'blue';
};
export type FocusSubject = { kind: 'task' | 'routine' | 'thought'; id: string };
export type JournalBlock = { id: string; createdAt: number | null; text: string };
export type Thought = { id: string; title: string; note?: string; blocks?: JournalBlock[]; focusedOn?: Day; focusSessions?: number[] };
export type Notice = { id: string; title: string; detail: string; at: number; read: boolean };

export type Focus = {
  taskId: string | null;
  subject?: FocusSubject | null;
  minutes: number;
  remaining: number;
  endsAt: number | null;
  creditedMs?: number;
  finished?: boolean;
  taskConfirmed?: boolean;
};
export type Reflection = { day: Day; feeling: string; note: string };
export type Snooze = { id: string; at: number; title: string; body: string; target: string };
export type Data = {
  version: 1;
  onboarded: boolean;
  settings: Settings;
  tasks: Task[];
  routines: Routine[];
  focus: Focus | null;
  parking: Thought[];
  reflections: Reflection[];
  rewards: Record<string, number>;
  savedVerses: string[];
  snoozes: Snooze[];
  lastSeen: Day | null;
  welcomeDismissedOn: Day | null;
  garden: { blooms: Day[]; earnedTasks: string[]; carrots: number; bundles: number; focusRemainderMs: number };
  verseHistory: Record<string, string>;
  notices: Notice[];
};

export const supportGoals = ['Leichter anfangen', 'Ans Erinnern denken', 'Routinen aufbauen', 'Zeit besser einschätzen'];

export const weekdays = [
  { id: 1, name: 'Mo', full: 'Montag' }, { id: 2, name: 'Di', full: 'Dienstag' },
  { id: 3, name: 'Mi', full: 'Mittwoch' }, { id: 4, name: 'Do', full: 'Donnerstag' },
  { id: 5, name: 'Fr', full: 'Freitag' }, { id: 6, name: 'Sa', full: 'Samstag' },
  { id: 0, name: 'So', full: 'Sonntag' },
];

export const defaultSettings: Settings = {
  goals: [], rhythm: 'Flexibel', start: '08:00', end: '21:00',
  workdays: [1, 2, 3, 4, 5], hurdles: [],
  reminders: false, routineReminders: true, taskReminders: true, maxReminders: 3, lead: 15,
  quiet: true, quietStart: '21:00', quietEnd: '08:00', privateReminders: true,
  dailyReminder: false, dailyReminderTime: '18:00', sound: true,
  font: 'normal', contrast: false, reduceMotion: false, faith: true,
  goatName: 'Ziegli', fur: 'vanilla', outfit: 'scarf', backdrop: 'lavender', accessory: 'none', accent: 'violet',
};

export function emptyData(): Data {
  return {
    version: 1, onboarded: false, settings: { ...defaultSettings }, tasks: [], routines: [],
    focus: null, parking: [], reflections: [], rewards: {}, savedVerses: [], snoozes: [], lastSeen: null, welcomeDismissedOn: null,
    garden: { blooms: [], earnedTasks: [], carrots: 0, bundles: 0, focusRemainderMs: 0 }, verseHistory: {}, notices: [],
  };
}

export function restoreData(raw: string): Data {
  const saved = JSON.parse(raw) as Partial<Data> | null;
  if (saved?.version !== 1 || !Array.isArray(saved.tasks) || !Array.isArray(saved.routines)) {
    throw new Error('Die gespeicherten Daten konnten nicht gelesen werden.');
  }
  const { goal, ...settings } = (saved.settings ?? {}) as Partial<Settings> & { goal?: string };
  const goals = settings.goals ?? (goal === 'Von allem etwas' ? supportGoals : goal ? [goal] : []);
  const defaults = emptyData();
  const focus = saved.focus && saved.focus.creditedMs == null
    ? { ...saved.focus, creditedMs: Math.max(0, saved.focus.minutes * 60_000 - remainingMs(saved.focus, Date.now())) }
    : saved.focus ?? null;
  return { ...defaults, ...saved, version: 1, focus,
    garden: { ...defaults.garden, ...saved.garden }, settings: { ...defaultSettings, ...settings, goals } };
}

let serial = 0;
export function id() {
  serial += 1;
  return `${Date.now().toString(36)}-${serial.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function dayOf(date = new Date()): Day {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function dateAt(day: Day, time = '12:00'): Date {
  const [year, month, date] = day.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return new Date(year, month - 1, date, hour, minute, 0, 0);
}

export function addDays(day: Day, count: number): Day {
  const local = dateAt(day);
  local.setDate(local.getDate() + count);
  return dayOf(local);
}

export function dayNumber(day: Day) {
  return Math.floor(Date.parse(day) / 86_400_000);
}

export function validDay(day: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && dayOf(dateAt(day)) === day;
}

export function validTime(time: string) {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function timeBefore(time: string, minutes: number) {
  const [hour, minute] = time.split(':').map(Number);
  const total = (hour * 60 + minute - minutes + 1440) % 1440;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

export function isQuiet(date: Date, settings: Settings) {
  if (!settings.quiet || settings.quietStart === settings.quietEnd) return false;
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  const { quietStart, quietEnd } = settings;
  return quietStart < quietEnd
    ? time >= quietStart && time < quietEnd
    : time >= quietStart || time < quietEnd;
}

export function formatDay(day: Day, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) {
  return new Intl.DateTimeFormat('de-CH', options).format(dateAt(day));
}

export function whenLabel(day: Day, today: Day) {
  if (day === today) return 'Heute';
  if (day === addDays(today, 1)) return 'Morgen';
  return formatDay(day);
}

export function newTask(title: string, kind: Task['kind'] = 'task'): Task {
  return { id: id(), title, kind, due: null, time: null, remind: true, lead: null,
    priority: null, skippedOn: null, done: false, steps: [] };
}

export const templates = [
  { title: 'Morgenroutine', time: '08:00', steps: ['Ein Glas Wasser trinken', 'Fenster öffnen', 'Einen Blick auf Heute werfen'] },
  { title: 'Arbeitsstart', time: '09:00', steps: ['Arbeitsplatz vorbereiten', 'Eine Aufgabe auswählen', 'Zwei Minuten anfangen'] },
  { title: 'Heimkommen', time: '17:30', steps: ['Schlüssel ablegen', 'Etwas trinken', 'Kurz durchatmen'] },
  { title: 'Abendroutine', time: '20:30', steps: ['Sachen für morgen bereitlegen', 'Den Tag kurz abschliessen', 'Handy zur Seite legen'] },
];

export function newRoutine(title: string, steps: string[], days = weekdays.map((d) => d.id), time: string | null = null): Routine {
  return { id: id(), title, days, time, remind: true, steps: steps.map((step) => ({ id: id(), title: step })),
    log: {}, extraDays: [] };
}

export function priorities(data: Data, day: Day) {
  return data.tasks.filter((task) => task.kind === 'task' && task.priority === day && task.skippedOn !== day).slice(0, 3);
}

export function focusCandidate(data: Data, day: Day) {
  return priorities(data, day).find((task) => !task.done)
    ?? data.tasks.filter((task) => task.kind === 'task' && !task.done && task.skippedOn !== day
      && (!task.due || task.due <= day)).sort((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999'))[0];
}

export function nextAppointment(tasks: Task[], now: Date) {
  return tasks.filter((task) => task.kind === 'appointment' && !task.done && task.due && task.time
    && task.skippedOn !== dayOf(now)
    && dateAt(task.due, task.time).getTime() >= now.getTime())
    .sort((a, b) => `${a.due}${a.time}`.localeCompare(`${b.due}${b.time}`))[0];
}

export function updateTask(data: Data, task: Task): Data {
  return {
    ...data,
    tasks: data.tasks.some((item) => item.id === task.id) ? data.tasks.map((item) => item.id === task.id ? task : item) : [task, ...data.tasks],
    focus: task.done && data.focus?.taskId === task.id ? null : data.focus,
  };
}

export function toggleTaskDone(data: Data, id: string): Data {
  const task = data.tasks.find((item) => item.id === id);
  if (!task) return data;
  const updated = updateTask(data, { ...task, done: !task.done });
  return task.done ? updated : award(updated, `done:${task.id}`);
}

export function rescheduleTask(data: Data, task: Task, day: Day): Data {
  const next = updateTask(data, { ...task, due: day, priority: null, skippedOn: null });
  return award({ ...next, focus: next.focus?.taskId === task.id ? null : next.focus }, `plan:${task.id}:${day}`);
}

export function routineOn(routine: Routine, day: Day) {
  return routine.extraDays.includes(day) || routine.days.includes(dateAt(day).getDay());
}

export function routineProgress(routine: Routine, day: Day) {
  return routine.steps.filter((step) => routine.log[day]?.checked.includes(step.id)).length;
}

export function setRoutine(data: Data, routine: Routine): Data {
  return { ...data, routines: data.routines.some((item) => item.id === routine.id)
    ? data.routines.map((item) => item.id === routine.id ? routine : item) : [...data.routines, routine] };
}

export function toggleRoutineStep(data: Data, routine: Routine, day: Day, stepId: string): Data {
  const current = routine.log[day]?.checked ?? [];
  const wasChecked = current.includes(stepId);
  const checked = wasChecked ? current.filter((entry) => entry !== stepId) : [...current, stepId];
  const next = setRoutine(data, { ...routine, log: { ...routine.log, [day]: { checked } } });
  return wasChecked ? next : award(next, `routine:${routine.id}:${day}:${stepId}`);
}

export function moveRoutine(data: Data, routine: Routine, day: Day, target: Day): Data {
  const next = setRoutine(data, { ...routine,
    extraDays: [...new Set([...routine.extraDays, target])],
    log: { ...routine.log, [day]: { checked: routine.log[day]?.checked ?? [], status: 'moved', movedTo: target } },
  });
  return award(next, `routine-plan:${routine.id}:${day}`);
}

export function award(data: Data, key: string, points = 1): Data {
  return data.rewards[key] ? data : { ...data, rewards: { ...data.rewards, [key]: points } };
}

export function rewardsTotal(data: Data) {
  return Object.values(data.rewards).reduce((total, value) => total + value, 0);
}

export function remainingMs(focus: Focus, now: number) {
  return focus.endsAt === null ? focus.remaining : Math.max(0, focus.endsAt - now);
}

export function newFocus(taskId: string | null, minutes: number, now: number, running = true): Focus {
  const duration = minutes * 60_000;
  return { taskId, minutes, remaining: duration, endsAt: running ? now + duration : null, creditedMs: 0 };
}

export function pauseFocus(focus: Focus, now: number): Focus {
  return { ...focus, remaining: remainingMs(focus, now), endsAt: null };
}

export function resumeFocus(focus: Focus, now: number): Focus {
  return { ...focus, endsAt: now + (focus.remaining || focus.minutes * 60_000) };
}

export function hasGap(lastSeen: Day | null, today: Day) {
  return !!lastSeen && lastSeen < addDays(today, -1);
}
