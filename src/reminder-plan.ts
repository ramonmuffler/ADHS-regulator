import { addDays, dateAt, dayOf, isQuiet, routineOn, routineProgress, type Data } from './model';

export const horizonDays = 7;
export const maxPending = 60;
export type Reminder = { id: string; at: number; title: string; body: string; target: string; canSnooze: boolean };

export function plannedReminders(data: Data, now: Date): Reminder[] {
  const { settings } = data;
  if (!settings.reminders) return [];
  const today = dayOf(now);
  const lastDay = addDays(today, horizonDays - 1);
  const candidates: Reminder[] = [];
  const add = (entry: Reminder) => {
    const date = new Date(entry.at);
    if (entry.at <= now.getTime() || dayOf(date) > lastDay || isQuiet(date, settings)) return;
    candidates.push({
      ...entry,
      title: settings.privateReminders ? 'ADHS-Regulator' : entry.title,
      body: settings.privateReminders ? 'Eine Erinnerung wartet auf dich.' : entry.body,
    });
  };

  if (settings.taskReminders) {
    for (const task of data.tasks) {
      if (!task.due || !task.time || task.done || !task.remind || task.skippedOn === task.due) continue;
      const at = dateAt(task.due, task.time).getTime() - (task.lead ?? settings.lead) * 60_000;
      add({
        id: `task-${task.id}`, at, title: task.title, target: `task:${task.id}`, canSnooze: true,
        body: task.kind === 'appointment' ? 'Zeit zum Losgehen oder Bereitmachen.' : 'Zeit für einen kleinen Schritt.',
      });
    }
  }
  if (settings.routineReminders) {
    for (let offset = 0; offset < horizonDays; offset++) {
      const day = addDays(today, offset);
      for (const routine of data.routines) {
        if (!routine.time || !routine.remind || !routineOn(routine, day) || routine.log[day]?.status
          || routineProgress(routine, day) === routine.steps.length) continue;
        add({ id: `routine-${routine.id}-${day}`, target: `routine:${routine.id}`, at: dateAt(day, routine.time).getTime(),
          title: routine.title, body: 'Dein erster Schritt ist bereit.', canSnooze: true });
      }
    }
  }
  if (settings.dailyReminder) {
    for (let offset = 0; offset < horizonDays; offset++) {
      const day = addDays(today, offset);
      add({ id: `today-${day}`, target: 'today', at: dateAt(day, settings.dailyReminderTime).getTime(),
        title: 'Ein kleiner Check-in', body: 'Schau bei Ziegli vorbei und wähle deinen nächsten Schritt.', canSnooze: false });
    }
  }
  const byDay: Record<string, number> = {};
  const normal = candidates.sort((a, b) => a.at - b.at).filter((candidate) => {
    const day = dayOf(new Date(candidate.at));
    const count = byDay[day] ?? 0;
    if (count >= settings.maxReminders) return false;
    byDay[day] = count + 1;
    return true;
  });
  // Explicit snoozes are separate from the limit for automatic reminders.
  for (const snooze of data.snoozes) {
    const [kind, id] = snooze.target.split(':');
    const day = dayOf(new Date(snooze.at));
    const task = data.tasks.find((item) => item.id === id);
    const routine = data.routines.find((item) => item.id === id);
    const active = kind === 'task'
      ? settings.taskReminders && task?.remind && !task.done && task.skippedOn !== day
      : settings.routineReminders && routine?.remind && !routine.log[day]?.status && routineProgress(routine, day) < routine.steps.length;
    if (active) add({ ...snooze, canSnooze: true });
  }
  if (data.focus?.endsAt) {
    add({ id: 'focus-end', at: data.focus.endsAt, title: 'Deine Fokuszeit ist um',
      body: 'Du entscheidest, wie es weitergeht.', target: 'focus', canSnooze: false });
  }
  const explicit = candidates.filter((candidate) => candidate.id === 'focus-end' || candidate.id.startsWith('snooze-'));
  return [...explicit, ...normal].slice(0, maxPending);
}
