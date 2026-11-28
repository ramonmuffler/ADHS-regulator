import { dayNumber, type Data, type Day, type Task } from './model';

const flowerColors = [
  { petal: '#F482A9', shadow: '#CB457A', center: '#FFD68A' },
  { petal: '#B49AEC', shadow: '#8961C8', center: '#FFE9A4' },
  { petal: '#FDAC79', shadow: '#DD6E51', center: '#FFE9AF' },
  { petal: '#87C5EF', shadow: '#4F92BF', center: '#FFF0A2' },
  { petal: '#F9D96D', shadow: '#D99935', center: '#A96058' },
  { petal: '#EB9ACB', shadow: '#B75C9E', center: '#FCE7A1' },
  { petal: '#94D4BB', shadow: '#5AA788', center: '#FDF0A3' },
];

export const minimumBloomTasks = 4;

export function flowerForDay(day: Day) {
  const ordinal = dayNumber(day);
  const color = flowerColors[((ordinal % flowerColors.length) + flowerColors.length) % flowerColors.length];
  const cycle = Math.floor(ordinal / flowerColors.length);
  return { ...color, petals: 5 + ((cycle % 4) + 4) % 4, angle: ((ordinal % 23) + 23) % 23 };
}

export function gardenTasks(tasks: Task[], day: Day) {
  return tasks.filter((task) => task.kind === 'task' && (task.completedOn === day
    || ((task.priority === day || task.due === day) && task.skippedOn !== day)));
}

export function gardenProgress(tasks: Task[], day: Day) {
  const entries = gardenTasks(tasks, day);
  const done = entries.filter((task) => task.done).length;
  const required = Math.max(minimumBloomTasks, entries.length);
  return { done, total: entries.length, required, ratio: done / required };
}

export function creditTaskProgress(previous: Data, next: Data, day: Day): Data {
  const before = new Map(previous.tasks.map((task) => [task.id, task]));
  const earnedTasks = new Set(next.garden.earnedTasks);
  let earned = 0;
  const tasks = next.tasks.map((task) => {
    const prior = before.get(task.id);
    if (prior?.done && task.done) {
      return prior.completedOn === task.completedOn ? task : { ...task, completedOn: prior.completedOn };
    }
    if (!prior?.done && !task.done) return task;
    if (!task.done) return { ...task, completedOn: null };
    if (task.kind === 'task' && !earnedTasks.has(task.id)) {
      earnedTasks.add(task.id);
      earned += 1;
    }
    return { ...task, completedOn: day };
  });
  const { done, total } = gardenProgress(tasks, day);
  const bloom = done >= minimumBloomTasks && done === total && !next.garden.blooms.includes(day)
    && tasks.some((task) => task.kind === 'task' && task.completedOn === day);
  if (!bloom && !earned && tasks.every((task, index) => task === next.tasks[index])) return next;
  return {
    ...next, tasks,
    garden: { ...next.garden, earnedTasks: earned ? [...earnedTasks] : next.garden.earnedTasks,
      blooms: bloom ? [...next.garden.blooms, day] : next.garden.blooms,
      carrots: next.garden.carrots + earned + (bloom ? 2 : 0) },
  };
}

export function feedCarrot(data: Data, kind: 'carrots' | 'bundles' = 'carrots'): Data {
  if (data.garden[kind] < 1) return data;
  return { ...data, garden: { ...data.garden, [kind]: data.garden[kind] - 1 } };
}
