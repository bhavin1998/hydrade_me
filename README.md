# Hydrade Me 💧

A clean, refreshing **Water Reminder** app that pushes notifications to help you hit
your daily hydration goal — works fully offline, syncs when you reconnect, visualises
weekly trends, and rewards consistency with badges.

> A product of **DB Code Craft**.

Built with **bare React Native (CLI)** — no Expo. One codebase, runs on **iOS and Android**.

---

## Features

- 🔔 **Push reminders** — local scheduled notifications (Notifee) nudge you through the
  day on a configurable interval + active hours. A celebration fires when you hit goal.
- 📴 **Offline-first** — every drink is logged instantly to on-device storage. No network
  needed. A durable sync queue drains to the backend automatically on reconnect (live
  status pill on the home screen).
- 📊 **Progress dashboard** — animated weekly bar chart with goal line, plus weekly total,
  daily average, best day, goal-days and a consistency score.
- 🏅 **Gamification** — 8 unlockable badges (streaks, overflow, early bird, hydration
  hero…).
- 🎯 **Animated progress ring** — real-time % of daily goal, quick-add cups + custom
  amounts, haptic feedback.
- 🌗 **Dark mode** — light / dark / system, refreshing blue palette tuned for both,
  minimalist typography for readability and reduced eye strain.

## Tech stack

| Concern | Choice |
|---|---|
| Framework | React Native 0.85 (CLI, no Expo), React 19 |
| Navigation | React Navigation 7 (native-stack + bottom-tabs) |
| State | Zustand + `persist` (AsyncStorage) |
| Offline sync | `@react-native-community/netinfo` + durable queue |
| Notifications | `@notifee/react-native` (local schedules) |
| Charts / ring | `react-native-svg` + `react-native-reanimated` 4 |
| Haptics | `react-native-haptic-feedback` |
| Storage | `@react-native-async-storage/async-storage` |
| Path alias | `babel-plugin-module-resolver` (`@/` → `src/`) |

## Prerequisites

Set up the React Native CLI environment (JDK 17, Android Studio + SDK, Xcode on macOS):
<https://reactnative.dev/docs/set-up-your-environment>

- Node >= 22.11
- Android: Android SDK + an emulator or USB device
- iOS (macOS only): Xcode + CocoaPods (`bundle install` then `bundle exec pod install`)

## Getting started

```bash
npm install

# iOS only (macOS): install pods first
cd ios && bundle install && bundle exec pod install && cd ..

# Terminal 1 — Metro
npm start

# Terminal 2 — build + launch
npm run android      # Android emulator / device
npm run ios          # iOS simulator (macOS)
```

> Notifications + haptics need a **real device or emulator/simulator** — they no-op
> in headless contexts. Android 13+ prompts for notification permission on first run.

## Scripts

| Script | Does |
|---|---|
| `npm start` | Start Metro bundler |
| `npm run android` | Build + run on Android |
| `npm run ios` | Build + run on iOS |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run pods` | `pod install` (iOS) |

## Project structure

```
App.tsx                    # Root: providers, NavigationContainer, sync/notif bootstrap
index.js                   # Entry — registers App, imports gesture-handler
android/  ios/             # Native projects (RN CLI)
src/
  navigation/RootNavigator.tsx   # Stack (Onboarding | Main) + bottom tabs
  screens/                       # Onboarding, Home, Dashboard, Badges, Settings
  components/                    # ProgressRing, WeeklyChart, BadgeCard, WaterButton, SyncBadge, Card
  services/                      # storage, sync (offline queue), notifications (Notifee), haptics
  store/                         # Zustand water store + badge engine
  theme/                         # Colour palette + light/dark ThemeProvider
  constants/                     # badges catalogue, app metadata
  utils/date.ts                  # Day-key + streak helpers
```

## How offline sync works

1. Every mutation (`addDrink`, `removeDrink`, `setGoal`) writes to local state +
   AsyncStorage **synchronously** and enqueues a `SyncItem`.
2. `syncService` watches connectivity via NetInfo. While offline, items wait.
3. On reconnect, the queue flushes to the backend in batches with retry + cap.
4. Set `API_URL` in [src/services/sync.ts](src/services/sync.ts) to a real `POST /sync`
   endpoint to go live. Without it the service runs in mock mode (accepts every batch).

## Notes / next steps

- App **icons + splash** use RN CLI defaults. Replace `android/app/src/main/res/mipmap-*`
  and the iOS asset catalog with branded blue assets before shipping.
- Native modules are autolinked. After adding/removing native deps, re-run
  `pod install` (iOS) and rebuild.
- Reanimated 4 requires the **new architecture** (default in RN 0.85) and the
  `react-native-worklets/plugin` Babel plugin (already wired in `babel.config.js`).
