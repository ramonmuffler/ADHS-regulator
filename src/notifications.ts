import type { Reminder } from './reminder-plan';

export const remindersSupported = false;
export async function requestReminderPermission(): Promise<boolean> { return false; }
export async function syncNotifications(_reminders: Reminder[], _clear = false): Promise<'unsupported' | 'ok' | 'denied'> { return 'unsupported'; }
export function listenForNotifications(_onResponse: (response: ReminderResponse) => void) {
  return () => {};
}

export type ReminderResponse = { id: string; target: string; snooze: boolean; title: string; body: string };
