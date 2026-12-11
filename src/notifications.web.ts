import type { Reminder } from './reminder-plan';
import type { ReminderResponse } from './notifications';

export const remindersSupported = typeof window !== 'undefined' && window.isSecureContext
  && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const key = 'regulator-push-installation';
const registration = remindersSupported ? navigator.serviceWorker.register('/sw.js').catch(() => null) : Promise.resolve(null);

export async function requestReminderPermission(): Promise<boolean> {
  if (!remindersSupported) return false;
  // Start the prompt in the original button gesture.
  if (await Notification.requestPermission() !== 'granted') return false;
  const response = await fetch('/api/push/key', { cache: 'no-store' });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('Web Push ist noch nicht eingerichtet.');
  const { publicKey } = await response.json();
  if (!publicKey || !await registration) throw new Error('Web Push fehlt.');
  const worker = await navigator.serviceWorker.ready;
  await (await worker.pushManager.getSubscription() ?? worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey }));
  return true;
}

let pending: Promise<unknown> = Promise.resolve();
let previous = '';

export function syncNotifications(reminders: Reminder[], clear = false): Promise<'unsupported' | 'ok' | 'denied'> {
  const run = pending.catch(() => {}).then(async () => {
    if (!remindersSupported) return 'unsupported' as const;
    const worker = await registration;
    if (!worker) return 'unsupported' as const;
    const subscription = await worker.pushManager.getSubscription();
    const existing = localStorage.getItem(key);
    if (!existing && !subscription) return Notification.permission === 'denied' ? 'denied' as const : 'ok' as const;
    const token = existing ?? Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(key, token);
    const payload = JSON.stringify({ clear, subscription: subscription?.toJSON(), reminders: reminders
      .map(({ id, at, target, title, body }) => ({ id, at, target, title, body })) });
    if (payload !== previous && (reminders.length === 0 || subscription)) {
      const response = await fetch('/api/push/schedule', { method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: payload });
      if (!response.ok) throw new Error('Zeitplan konnte nicht gespeichert werden.');
      previous = payload;
    }
    return Notification.permission === 'denied' ? 'denied' as const : 'ok' as const;
  });
  pending = run;
  return run;
}

export function listenForNotifications(onResponse: (response: ReminderResponse) => void) {
  if (!remindersSupported) return () => {};
  function open(target: string) {
    if (/^(today|focus|(?:task|routine):[\w-]+)$/.test(target)) onResponse({ id: target, target, snooze: false, title: '', body: '' });
  }
  const url = new URL(location.href);
  const target = url.searchParams.get('reminder');
  if (target) { url.searchParams.delete('reminder'); history.replaceState(null, '', url); open(target); }
  const listener = (event: MessageEvent) => { if (event.data?.type === 'reminder') open(String(event.data.target)); };
  navigator.serviceWorker.addEventListener('message', listener);
  return () => navigator.serviceWorker.removeEventListener('message', listener);
}
