import notifee, {
  AndroidImportance,
  AuthorizationStatus,
  RepeatFrequency,
  TriggerType,
  TimestampTrigger,
} from '@notifee/react-native';

/**
 * Local reminder notifications via Notifee.
 *
 * Schedules repeating daily reminders between a configurable start/end hour so
 * users are nudged to hydrate through the day. Fully offline — no server needed.
 */

const CHANNEL_ID = 'reminders';

const REMINDER_MESSAGES = [
  'Time for a sip! 💧',
  'Stay refreshed — drink some water 🌊',
  'Hydration check! Your body will thank you 💙',
  'A glass of water now keeps the thirst away 🥤',
  "Don't forget to hydrate! 💦",
];

/** Create the Android notification channel. Safe to call repeatedly. */
export async function initNotifications(): Promise<void> {
  await notifee.createChannel({
    id: CHANNEL_ID,
    name: 'Hydration Reminders',
    importance: AndroidImportance.HIGH,
    vibration: true,
  });
}

export async function requestPermissions(): Promise<boolean> {
  const settings = await notifee.requestPermission();
  return (
    settings.authorizationStatus === AuthorizationStatus.AUTHORIZED ||
    settings.authorizationStatus === AuthorizationStatus.PROVISIONAL
  );
}

/** Next epoch-ms occurrence of the given local hour (today if still ahead, else tomorrow). */
function nextOccurrence(hour: number): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, 0, 0, 0);
  if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
  return next.getTime();
}

/**
 * Reschedule the full set of daily reminders.
 * @param intervalHours gap between reminders
 * @param startHour first reminder hour (24h)
 * @param endHour last reminder hour (24h)
 */
export async function scheduleReminders(
  intervalHours: number,
  startHour = 8,
  endHour = 22
): Promise<number> {
  await cancelReminders();

  const granted = await requestPermissions();
  if (!granted) return 0;
  await initNotifications();

  let scheduled = 0;
  for (let hour = startHour; hour <= endHour; hour += intervalHours) {
    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: nextOccurrence(hour),
      repeatFrequency: RepeatFrequency.DAILY,
    };
    await notifee.createTriggerNotification(
      {
        id: `reminder-${hour}`,
        title: 'Hydrade Me',
        body: REMINDER_MESSAGES[scheduled % REMINDER_MESSAGES.length],
        android: { channelId: CHANNEL_ID, pressAction: { id: 'default' } },
      },
      trigger
    );
    scheduled += 1;
  }
  return scheduled;
}

export async function cancelReminders(): Promise<void> {
  await notifee.cancelTriggerNotifications();
}

/** Immediate celebratory notification when the daily goal is reached. */
export async function notifyGoalReached(): Promise<void> {
  await initNotifications();
  await notifee.displayNotification({
    title: 'Goal reached! 🎉',
    body: "You've hit your hydration goal today. Amazing work!",
    android: { channelId: CHANNEL_ID, pressAction: { id: 'default' } },
  });
}
