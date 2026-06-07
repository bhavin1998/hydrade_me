import { pick, types, errorCodes, isErrorWithCode } from '@react-native-documents/picker';

export type PickedSound = { uri: string; name: string };

/**
 * Open the system file manager so the user can choose an audio file to use as
 * the reminder notification sound.
 *
 * Uses `mode: 'open'` + `requestLongTermAccess` so Android grants a *persistable*
 * read permission on the `content://` URI — required because the system plays the
 * channel sound long after the picker closes (and across reboots).
 *
 * @returns the picked sound, or null if the user cancelled.
 */
export async function pickReminderSound(): Promise<PickedSound | null> {
  try {
    const [file] = await pick({
      mode: 'open',
      requestLongTermAccess: true,
      type: [types.audio],
    });
    if (!file?.uri) return null;
    return { uri: file.uri, name: file.name ?? 'Custom sound' };
  } catch (err) {
    if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) return null;
    throw err;
  }
}
