import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { ReminderResponse } from './notifications';
import type { Reminder } from './reminder-plan';

const channelId = 'ziegli-reminders';
const categoryId = 'local-reminder';
const owner = 'adhs-regulator';
export const remindersSupported = true;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
  }),
});

async function prepare() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(channelId, {
      // AndroidImportance is re-exported by Expo through a .types module.
      // eslint-disable-next-line import/namespace
      name: 'Sanfte Erinnerungen', importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  await Notifications.setNotificationCategoryAsync(categoryId, [
    { identifier: 'snooze', buttonTitle: 'In 10 Min.', options: { opensAppToForeground: true } },
  ]);
}

function allowed(permissions: Notifications.NotificationPermissionsStatus) {
  // eslint-disable-next-line import/namespace
  return permissions.granted || permissions.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

export async function requestReminderPermission() {
  await prepare();
  const current = await Notifications.getPermissionsAsync();
  if (allowed(current)) return true;
  return current.canAskAgain && allowed(await Notifications.requestPermissionsAsync());
}

let pending = Promise.resolve();

export function syncNotifications(reminders: Reminder[], _clear = false): Promise<'ok' | 'denied'> {
  const run = pending.then(async () => {
    const existing = (await Notifications.getAllScheduledNotificationsAsync())
      .filter((entry) => entry.content.data?.owner === owner);
    const permissions = await Notifications.getPermissionsAsync();
    const granted = allowed(permissions);
    const wanted = new Map((granted ? reminders : []).map((entry) => [entry.id, entry]));
    for (const entry of existing) {
      const match = wanted.get(entry.identifier);
      if (match && entry.content.data?.signature === signature(match)) {
        wanted.delete(entry.identifier);
      } else {
        await Notifications.cancelScheduledNotificationAsync(entry.identifier);
      }
    }
    if (!granted) return 'denied' as const;
    if (wanted.size) await prepare();
    for (const entry of wanted.values()) {
      if (entry.at <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: entry.id,
        content: {
          title: entry.title, body: entry.body,
          categoryIdentifier: entry.canSnooze ? categoryId : undefined,
          data: { owner, signature: signature(entry), target: entry.target },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: entry.at, channelId },
      });
    }
    return 'ok' as const;
  });
  pending = run.then(() => {}, () => {});
  return run;
}

function signature(entry: Reminder) {
  return JSON.stringify([entry.at, entry.title, entry.body, entry.target, entry.canSnooze]);
}

export function listenForNotifications(onResponse: (response: ReminderResponse) => void) {
  const seen = new Set<string>();
  const handle = (response: Notifications.NotificationResponse) => {
    const request = response.notification.request;
    if (request.content.data?.owner !== owner || typeof request.content.data.target !== 'string') return;
    const responseId = `${request.identifier}:${response.notification.date}:${response.actionIdentifier}`;
    if (seen.has(responseId)) return;
    seen.add(responseId);
    Notifications.clearLastNotificationResponse();
    onResponse({
      id: responseId, target: request.content.data.target, snooze: response.actionIdentifier === 'snooze',
      title: request.content.title ?? 'ADHS-Regulator', body: request.content.body ?? 'Eine Erinnerung wartet auf dich.',
    });
  };
  const subscription = Notifications.addNotificationResponseReceivedListener(handle);
  const last = Notifications.getLastNotificationResponse();
  if (last) handle(last);
  return () => subscription.remove();
}
