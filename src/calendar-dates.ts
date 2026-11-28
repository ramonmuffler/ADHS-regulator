import { addDays, dateAt, dayOf, type Day } from './model';

export function shiftMonth(day: Day, offset: number): Day {
  const date = dateAt(day);
  date.setDate(1);
  date.setMonth(date.getMonth() + offset);
  return dayOf(date);
}

export function calendarDays(month: Day): Day[] {
  const first = shiftMonth(month, 0);
  const date = dateAt(first);
  const offset = (date.getDay() + 6) % 7;
  const count = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const cells = Math.ceil((offset + count) / 7) * 7;
  return Array.from({ length: cells }, (_, index) => addDays(first, index - offset));
}

export function weekDays(day: Day): Day[] {
  const offset = (dateAt(day).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, index) => addDays(day, index - offset));
}
