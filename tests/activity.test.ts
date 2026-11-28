import assert from 'node:assert/strict';
import test from 'node:test';
import { settleFocus } from '../src/activity';
import { feedCarrot } from '../src/garden-progress';
import { dateAt, emptyData, newFocus, pauseFocus, restoreData, resumeFocus, type Data } from '../src/model';
import { plannedReminders } from '../src/reminder-plan';

const day = '2026-11-28';
const now = dateAt(day, '14:00').getTime();
const minute = 60_000;

test('active minutes carry across sessions, exclude pauses, and settle only once', () => {
  const two = newFocus(null, 2, now);
  const paused = pauseFocus(two, now + minute);
  let data = settleFocus({ ...emptyData(), focus: paused }, now + 9 * minute);
  assert.equal(data.garden.focusRemainderMs, minute);
  const resumed = resumeFocus(data.focus!, now + 9 * minute);
  data = settleFocus({ ...data, focus: resumed }, now + 10 * minute);
  assert.equal(data.garden.focusRemainderMs, 2 * minute);
  assert.equal(data.garden.bundles, 0);

  const focus = newFocus(null, 10, now + 10 * minute);
  data = settleFocus({ ...data, focus }, now + 23 * minute);
  assert.equal(data.garden.bundles, 2);
  assert.equal(data.garden.focusRemainderMs, 2 * minute);
  assert.equal(settleFocus(data, now + 24 * minute), data);
  assert.equal(data.notices.filter((notice) => notice.id.startsWith('bundle:')).length, 1);
  const fed = feedCarrot(restoreData(JSON.stringify(data)), 'bundles');
  assert.equal(fed.garden.bundles, 1);
  assert.equal(fed.garden.carrots, 0);
});

test('closing an active thought focus preserves its note and adds it to thought history', () => {
  const focus = { ...newFocus(null, 5, now), subject: { kind: 'thought' as const, id: 'note' } };
  const state: Data = { ...emptyData(), focus, parking: [{ id: 'note', title: 'Idee', note: 'Skizze' }] };
  assert.equal(settleFocus(state, now, true).parking[0].focusedOn, undefined);
  const next = settleFocus(state, now + minute, true);
  assert.deepEqual(next.parking[0], { id: 'note', title: 'Idee', note: 'Skizze', focusedOn: day, focusSessions: [now + minute] });
  assert.equal(next.garden.focusRemainderMs, minute);
  assert.equal(settleFocus(next, now + 5 * minute), next);
  const again = { ...next, focus: { ...newFocus(null, 2, now + 5 * minute), subject: focus.subject } };
  const repeated = settleFocus(again, now + 7 * minute);
  assert.deepEqual(repeated.parking[0].focusSessions, [now + minute, now + 7 * minute]);
  assert.equal(repeated.parking[0].note, 'Skizze');

});

test('the check-in respects permission, local quiet hours, and hidden details', () => {
  const base = emptyData();
  const data = { ...base, settings: { ...base.settings, dailyReminder: true, dailyReminderTime: '18:05' } };
  assert.deepEqual(plannedReminders(data, new Date(now)), []);
  data.settings.reminders = true;
  const plan = plannedReminders(data, new Date(now));
  assert.equal(plan.length, 7);
  assert.equal(plan[0].at, dateAt(day, '18:05').getTime());
  assert.equal(plan[0].target, 'today');
  assert.equal(plan[0].title, 'ADHS-Regulator');
  data.settings.dailyReminderTime = '22:00';
  assert.deepEqual(plannedReminders(data, new Date(now)), []);
});
