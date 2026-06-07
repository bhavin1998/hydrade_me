import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

const OPTIONS = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };

/** Light tap feedback for primary actions. No-op if haptics unavailable. */
export function hapticLight() {
  try {
    ReactNativeHapticFeedback.trigger('impactLight', OPTIONS);
  } catch {
    // ignore — haptics are best-effort
  }
}
