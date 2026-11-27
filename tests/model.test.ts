import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, award, dateAt, emptyData, focusCandidate, hasGap, moveRoutine, newFocus, newRoutine, newTask,
  nextAppointment, pauseFocus, priorities, remainingMs, rescheduleTask, restoreData, resumeFocus, rewardsTotal, routineOn,
  routineProgress, toggleRoutineStep, validDay, validTime, type Data } from '../src/model';
import { plannedReminders } from '../src/reminder-plan';
import { dailyVerse, verses } from '../src/verses';

const day = '2026-11-27';
const tomorrow = '2026-11-28';

test('only open eligible tasks become the focus candidate', () => {
  const task = newTask('Post öffnen');
  const future = { ...newTask('Einkaufen'), due: tomorrow };
  const skipped = { ...newTask('Zimmertür reparieren'), skippedOn: day };
  const appointment = { ...newTask('Termin', 'appointment'), due: day, time: '10:00' };
  const picks = ['A', 'B', 'C', 'D'].map((title) => ({ ...newTask(title), priority: day, done: true }));
  const data = { ...emptyData(), tasks: [future, skipped, appointment, ...picks, task] };
  assert.equal(priorities(data, day).length, 3);
  assert.equal(focusCandidate(data, day)?.id, task.id);
  assert.equal(nextAppointment(data.tasks, dateAt(day, '08:00'))?.id, appointment.id);
  assert.equal(nextAppointment([{ ...appointment, skippedOn: day }], dateAt(day, '08:00')), undefined);
});

test('rescheduling releases today and preserves steps', () => {
  const task = { ...newTask('Post öffnen'), priority: day, steps: [{ id: 's', title: 'Umschlag holen', done: true }] };
  const data = { ...emptyData(), tasks: [task], focus: newFocus(task.id, 2, 0) };
  const moved = rescheduleTask(data, task, tomorrow);
  assert.equal(moved.tasks[0].due, tomorrow);
  assert.equal(moved.tasks[0].priority, null);
  assert.equal(moved.focus, null);
  assert.deepEqual(moved.tasks[0].steps, task.steps);
  assert.equal(rewardsTotal(rescheduleTask(moved, moved.tasks[0], tomorrow)), 1);
});

test('routine progress is per occurrence and a move adds a one-off date', () => {
  const routine = newRoutine('Abend', ['Glas Wasser', 'Tasche packen'], [5], '18:00');
  let data = { ...emptyData(), routines: [routine] };
  const step = routine.steps[0].id;
  for (let i = 0; i < 3; i++) data = toggleRoutineStep(data, data.routines[0], day, step);
  assert.equal(rewardsTotal(data), 1);
  assert.equal(routineProgress(data.routines[0], day), 1);
  assert.equal(routineProgress(data.routines[0], tomorrow), 0);
  assert.equal(routineOn(routine, tomorrow), false);
  const moved = moveRoutine(data, data.routines[0], day, tomorrow).routines[0];
  assert.equal(routineOn(moved, tomorrow), true);
  assert.equal(moved.log[day].status, 'moved');
  assert.deepEqual(moved.log[day].checked, [step]);
});

test('a paused timer keeps its time and a resumed timer uses a wall-clock deadline', () => {
  const start = 1_000_000;
  const focus = newFocus(null, 2, start);
  const paused = pauseFocus(focus, start + 17_000);
  assert.equal(remainingMs(paused, start + 420_000), 103_000);
  const resumed = resumeFocus(paused, start + 420_000);
  assert.equal(remainingMs(resumed, start + 480_000), 43_000);
  assert.equal(remainingMs(resumed, start + 540_000), 0);
  assert.equal(remainingMs(resumeFocus(pauseFocus(resumed, start + 540_000), start + 545_000), start + 545_000), 120_000);
});

test('saved state round trips, new settings receive defaults and corrupt records fail safely', () => {
  const state: Data = award({ ...emptyData(), tasks: [newTask('Tasche packen')], lastSeen: day }, 'one');
  assert.deepEqual(restoreData(JSON.stringify(state)), state);
  assert.equal(restoreData(JSON.stringify({ ...state, settings: { goatName: 'Milo' } })).settings.privateReminders, true);
  assert.throws(() => restoreData('invalid'));
  assert.throws(() => restoreData('{"version":2}'));
  assert.equal(hasGap(day, tomorrow), false);
  assert.equal(hasGap(day, addDays(day, 2)), true);
});

test('reminders honour limits, local times, quiet hours, privacy and completion', () => {
  const state = emptyData();
  state.settings = { ...state.settings, reminders: true, maxReminders: 1 };
  state.tasks = [
    { ...newTask('Privater Termin', 'appointment'), due: day, time: '10:00', lead: 30 },
    { ...newTask('Später'), due: day, time: '11:30' },
    { ...newTask('Ruhezeit'), due: day, time: '22:30' },
    { ...newTask('Abgehakt'), due: day, time: '09:00', done: true },
  ];
  state.routines = [newRoutine('Morgenroutine', ['1'], [6], '08:00')];
  const reminders = plannedReminders(state, dateAt(day, '08:01'));
  assert.equal(reminders.length, 2);
  assert.equal(reminders[0].at, dateAt(day, '09:30').getTime());
  assert.equal(reminders[0].title, 'ADHS-Regulator');
  assert.equal(reminders[1].at, dateAt(tomorrow, '08:00').getTime());
  assert.deepEqual(plannedReminders({ ...state, settings: { ...state.settings, reminders: false } }, dateAt(day, '08:01')), []);
});

test('a snooze in quiet time, a muted context or a deleted task schedules no alert', () => {
  const state = emptyData();
  const task = newTask('Notiz');
  state.settings.reminders = true;
  state.tasks = [task];
  state.snoozes = [{ id: 'snooze-1', at: dateAt(day, '23:00').getTime(), title: 'Notiz', body: '', target: `task:${task.id}` }];
  const now = dateAt(day, '20:00');
  assert.deepEqual(plannedReminders(state, now), []);
  state.snoozes[0].at = dateAt(day, '20:10').getTime();
  assert.equal(plannedReminders(state, now).length, 1);
  assert.deepEqual(plannedReminders({ ...state, tasks: [] }, now), []);
  assert.deepEqual(plannedReminders({ ...state, settings: { ...state.settings, taskReminders: false } }, now), []);
});

test('calendar input rejects overflow dates and daily verse changes by calendar day', () => {
  assert.equal(validDay('2026-02-29'), false);
  assert.equal(validDay('2028-02-29'), true);
  assert.equal(validTime('24:00'), false);
  assert.equal(validTime('08:30'), true);
  assert.notEqual(dailyVerse(day).id, dailyVerse(tomorrow).id);
  assert.equal(dailyVerse(day).id, dailyVerse(addDays(day, verses.length)).id);
});
