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
 *
 * Sound & vibration are properties of the Android notification *channel* and are
 * immutable once a channel exists. To honour user changes we derive the channel
 * id from the (sound, vibration) config: a different config => a different
 * channel id => a fresh channel with the new behaviour. Stale channels are
 * pruned on each reschedule.
 */

const CHANNEL_PREFIX = 'reminders';
const DEFAULT_VIBRATION_PATTERN = [0, 400, 250, 400];
// Android refuses to display a notification without a small icon. `ic_launcher`
// always exists (referenced by AndroidManifest), so it is a safe default.
const SMALL_ICON = 'ic_launcher';

export type ReminderChannelOpts = {
  vibration: boolean;
  /** Custom sound URI, or null for the default system notification sound. */
  soundUri: string | null;
};

const REMINDER_MESSAGES = [
  'Time for a sip! 💧',
  'Stay refreshed — drink some water 🌊',
  'Hydration check! Your body will thank you 💙',
  'A glass of water now keeps the thirst away 🥤',
  "Don't forget to hydrate! 💦",
];

/** Currently active reminder channel id, reused by one-off notifications. */
let currentChannelId = CHANNEL_PREFIX;

/** Tiny stable hash so equal configs map to the same channel id. */
function hashConfig(opts: ReminderChannelOpts): string {
  const raw = `${opts.vibration ? 'v1' : 'v0'}|${opts.soundUri ?? 'default'}`;
  let h = 5381;
  for (let i = 0; i < raw.length; i++) h = (h * 33) ^ raw.charCodeAt(i);
  return (h >>> 0).toString(36);
}

function channelIdFor(opts: ReminderChannelOpts): string {
  return `${CHANNEL_PREFIX}-${hashConfig(opts)}`;
}

/**
 * Ensure a channel exists for the given config and remove obsolete ones.
 * Returns the channel id to attach notifications to.
 */
async function ensureReminderChannel(opts: ReminderChannelOpts): Promise<string> {
  const id = channelIdFor(opts);

  // Prune any older reminder channels so the app's channel list stays clean.
  try {
    const channels = await notifee.getChannels();
    await Promise.all(
      channels
        .filter((c) => c.id.startsWith(CHANNEL_PREFIX) && c.id !== id)
        .map((c) => notifee.deleteChannel(c.id))
    );
  } catch {
    // best-effort cleanup
  }

  await notifee.createChannel({
    id,
    name: 'Hydration Reminders',
    importance: AndroidImportance.HIGH,
    vibration: opts.vibration,
    vibrationPattern: opts.vibration ? DEFAULT_VIBRATION_PATTERN : undefined,
    sound: opts.soundUri ?? 'default',
  });

  currentChannelId = id;
  return id;
}

const DEFAULT_OPTS: ReminderChannelOpts = { vibration: true, soundUri: null };

/** Create the default reminder channel. Safe to call repeatedly. */
export async function initNotifications(): Promise<void> {
  await ensureReminderChannel(DEFAULT_OPTS);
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
 * @param opts sound/vibration channel behaviour
 */
export async function scheduleReminders(
  intervalHours: number,
  startHour = 8,
  endHour = 22,
  opts: ReminderChannelOpts = DEFAULT_OPTS
): Promise<number> {
  await cancelReminders();

  const granted = await requestPermissions();
  if (!granted) return 0;

  const channelId = await ensureReminderChannel(opts);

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
        android: { channelId, smallIcon: SMALL_ICON, pressAction: { id: 'default' } },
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
  await notifee.displayNotification({
    title: 'Goal reached! 🎉',
    body: "You've hit your hydration goal today. Amazing work!",
    android: { channelId: currentChannelId, smallIcon: SMALL_ICON, pressAction: { id: 'default' } },
  });
}

/**
 * Fire a one-off notification so the user can preview their chosen sound/vibration.
 * @returns 'shown' on success, 'denied' if notification permission is not granted.
 */
export async function previewReminder(opts: ReminderChannelOpts): Promise<'shown' | 'denied'> {
  const granted = await requestPermissions();
  if (!granted) return 'denied';
  const channelId = await ensureReminderChannel(opts);
  await notifee.displayNotification({
    title: 'Hydrade Me',
    body: 'This is how your reminders will look. 💧',
    android: { channelId, smallIcon: SMALL_ICON, pressAction: { id: 'default' } },
  });
  return 'shown';
}
