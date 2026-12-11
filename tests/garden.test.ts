import assert from 'node:assert/strict';
import test from 'node:test';
import { calendarDays, shiftMonth, weekDays } from '../src/calendar-dates';
import { creditTaskProgress, feedCarrot, flowerForDay, gardenProgress } from '../src/garden-progress';
import { addDays, emptyData, newTask, restoreData, supportGoals, updateTask, type Data } from '../src/model';
import { nextFeelingVerse, verseCategories, verses } from '../src/verses';

const today = '2026-11-28';
const tomorrow = addDays(today, 1);

test('three completions including Inbox entries water the daily flower and save one bloom', () => {
  const one = { ...newTask('Post'), priority: today };
  const two = { ...newTask('Anruf'), due: today, priority: addDays(today, -1) };
  const three = newTask('Recycling');
  const four = newTask('Wäsche');
  const appointment = { ...newTask('Termin', 'appointment'), due: today };
  let data: Data = { ...emptyData(), tasks: [one, two, three, four, appointment] };
  data = creditTaskProgress(data, updateTask(data, { ...one, done: true }), today);
  assert.deepEqual(gardenProgress(data.tasks, today), { done: 1, total: 2, required: 3, ratio: 1 / 3 });
  assert.equal(data.garden.carrots, 1);
  data = creditTaskProgress(data, updateTask(data, { ...two, done: true }), today);
  data = creditTaskProgress(data, updateTask(data, { ...appointment, done: true }), today);
  assert.equal(data.tasks.find((task) => task.id === appointment.id)?.completedOn, today);
  assert.deepEqual(data.garden.blooms, []);
  data = creditTaskProgress(data, updateTask(data, { ...three, done: true }), today);
  assert.deepEqual(data.garden.blooms, [today]);
  assert.equal(data.garden.carrots, 5);
  data = creditTaskProgress(data, updateTask(data, { ...four, done: true }), today);
  assert.deepEqual(data.garden.blooms, [today]);
  assert.equal(data.garden.carrots, 6);
  assert.deepEqual(gardenProgress(data.tasks, tomorrow), { done: 0, total: 0, required: 3, ratio: 0 });
  assert.notDeepEqual(flowerForDay(today), flowerForDay(tomorrow));
});

test('edits, rechecking and feeding preserve the first rewards and the completion date', () => {
  const task = newTask('Inbox');
  let data = { ...emptyData(), tasks: [task] };
  data = creditTaskProgress(data, updateTask(data, { ...task, done: true }), today);
  data = creditTaskProgress(data, updateTask(data, { ...task, title: 'Geändert', done: true }), today);
  assert.equal(data.tasks[0].completedOn, today);
  data = creditTaskProgress(data, updateTask(data, { ...task, done: false }), today);
  assert.deepEqual(data.garden.blooms, []);
  data = creditTaskProgress(data, updateTask(data, { ...task, done: true }), today);
  assert.equal(data.garden.carrots, 1);
  data = feedCarrot(data);
  assert.equal(data.garden.carrots, 0);
  assert.equal(feedCarrot(data), data);
  assert.deepEqual(restoreData(JSON.stringify(data)), data);
});

test('three completions grow a flower even when other tasks remain', () => {
  const needed = ['Post', 'Anruf', 'Einkauf', 'Wäsche'].map((title) => ({ ...newTask(title), due: today }));
  const deferred = { ...newTask('Boden'), due: today };
  let data: Data = { ...emptyData(), tasks: [...needed, deferred] };
  for (const task of needed) data = creditTaskProgress(data, updateTask(data, { ...task, done: true }), today);
  assert.deepEqual(data.garden.blooms, [today]);
  data = creditTaskProgress(data, updateTask(data, { ...deferred, due: tomorrow }), today);
  assert.deepEqual(data.garden.blooms, [today]);
  assert.equal(data.garden.carrots, 6);
});

test('older profiles retain opt-out and migrate the old goal into multi-select', () => {
  const old = { version: 1, tasks: [], routines: [], settings: { goal: 'Von allem etwas', faith: false } };
  const restored = restoreData(JSON.stringify(old));
  assert.deepEqual(restored.settings.goals, supportGoals);
  assert.equal(restored.settings.faith, false);
  assert.equal(emptyData().settings.faith, true);
  assert.equal(restored.garden.carrots, 0);
});

test('each feeling cycles through a local pool and never repeats the visible verse on a tap', () => {
  for (const category of verseCategories) {
    const pool = verses.filter((verse) => verse.category === category);
    assert.ok(pool.length >= 3);
    const shown = new Set<string>();
    let last: string | undefined;
    for (let i = 0; i < pool.length; i++) {
      const actual = nextFeelingVerse(category, last, last);
      assert.notEqual(actual.id, last);
      shown.add(actual.id);
      last = actual.id;
    }
    assert.equal(shown.size, pool.length);
    assert.notEqual(nextFeelingVerse(category, undefined, pool[0].id).id, pool[0].id);
  }
});

test('calendar grid starts on Monday and handles year boundaries and leap days', () => {
  assert.equal(shiftMonth('2026-12-31', 1), '2027-01-01');
  assert.equal(shiftMonth('2026-01-31', -1), '2025-12-01');
  const leap = calendarDays('2028-02-18');
  assert.equal(leap[0], '2028-01-31');
  assert.ok(leap.includes('2028-02-29'));
  assert.equal(leap.length % 7, 0);
  assert.deepEqual(weekDays('2027-01-01'), ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31',
    '2027-01-01', '2027-01-02', '2027-01-03']);
});
