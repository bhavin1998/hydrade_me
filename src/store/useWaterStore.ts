import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { BadgeId } from '@/constants/badges';
import { syncService } from '@/services/sync';
import { notifyGoalReached, scheduleReminders, cancelReminders } from '@/services/notifications';
import { dayKey, lastNDays } from '@/utils/date';

export type DrinkLog = {
  id: string;
  amount: number; // millilitres
  at: number; // epoch ms
  day: string; // YYYY-MM-DD
};

export type Settings = {
  goalMl: number;
  cupSizes: number[];
  notificationsEnabled: boolean;
  reminderIntervalHours: number;
  reminderStartHour: number;
  reminderEndHour: number;
  unit: 'ml' | 'oz';
  vibrationEnabled: boolean;
  /** Custom reminder sound URI picked from the file manager. null = default system sound. */
  soundUri: string | null;
  /** Display name of the picked sound, shown in Settings. */
  soundName: string | null;
};

type WaterState = {
  onboarded: boolean;
  logs: DrinkLog[];
  dailyTotals: Record<string, number>;
  unlockedBadges: Partial<Record<BadgeId, number>>; // badgeId -> unlocked epoch
  totalDrinks: number;
  settings: Settings;

  // actions
  completeOnboarding: (goalMl: number) => void;
  addDrink: (amount: number) => void;
  removeDrink: (id: string) => void;
  setGoal: (goalMl: number) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  applyReminders: () => Promise<void>;

  // selectors (pure helpers)
  todayTotal: () => number;
  currentStreak: () => number;
};

const DEFAULT_SETTINGS: Settings = {
  goalMl: 2000,
  cupSizes: [250, 500, 750],
  notificationsEnabled: true,
  reminderIntervalHours: 2,
  reminderStartHour: 8,
  reminderEndHour: 22,
  unit: 'ml',
  vibrationEnabled: true,
  soundUri: null,
  soundName: null,
};

/** Count consecutive goal-met days ending today (today counts only if met). */
function computeStreak(dailyTotals: Record<string, number>, goalMl: number): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 366; i++) {
    const key = dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i));
    if ((dailyTotals[key] ?? 0) >= goalMl) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export const useWaterStore = create<WaterState>()(
  persist(
    (set, get) => ({
      onboarded: false,
      logs: [],
      dailyTotals: {},
      unlockedBadges: {},
      totalDrinks: 0,
      settings: DEFAULT_SETTINGS,

      completeOnboarding: (goalMl) => {
        set((s) => ({ onboarded: true, settings: { ...s.settings, goalMl } }));
        get().applyReminders();
      },

      addDrink: (amount) => {
        const now = Date.now();
        const key = dayKey(new Date(now));
        const log: DrinkLog = {
          id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
          amount,
          at: now,
          day: key,
        };

        const prevTotal = get().dailyTotals[key] ?? 0;
        const newTotal = prevTotal + amount;
        const goal = get().settings.goalMl;

        set((s) => ({
          logs: [log, ...s.logs].slice(0, 500),
          dailyTotals: { ...s.dailyTotals, [key]: newTotal },
          totalDrinks: s.totalDrinks + 1,
        }));

        syncService.enqueue('log', { ...log });

        // Celebrate the moment the goal is first crossed today.
        if (prevTotal < goal && newTotal >= goal && get().settings.notificationsEnabled) {
          notifyGoalReached().catch(() => {});
        }

        evaluateBadges(set, get);
      },

      removeDrink: (id) => {
        const log = get().logs.find((l) => l.id === id);
        if (!log) return;
        set((s) => {
          const total = Math.max(0, (s.dailyTotals[log.day] ?? 0) - log.amount);
          return {
            logs: s.logs.filter((l) => l.id !== id),
            dailyTotals: { ...s.dailyTotals, [log.day]: total },
            totalDrinks: Math.max(0, s.totalDrinks - 1),
          };
        });
        syncService.enqueue('remove', { id });
      },

      setGoal: (goalMl) => {
        set((s) => ({ settings: { ...s.settings, goalMl } }));
        syncService.enqueue('goal', { goalMl });
        evaluateBadges(set, get);
      },

      updateSettings: (patch) => {
        set((s) => ({ settings: { ...s.settings, ...patch } }));
        get().applyReminders();
      },

      applyReminders: async () => {
        const {
          notificationsEnabled,
          reminderIntervalHours,
          reminderStartHour,
          reminderEndHour,
          vibrationEnabled,
          soundUri,
        } = get().settings;
        if (notificationsEnabled) {
          await scheduleReminders(reminderIntervalHours, reminderStartHour, reminderEndHour, {
            vibration: vibrationEnabled,
            soundUri,
          });
        } else {
          await cancelReminders();
        }
      },

      todayTotal: () => get().dailyTotals[dayKey()] ?? 0,
      currentStreak: () => computeStreak(get().dailyTotals, get().settings.goalMl),
    }),
    {
      name: 'hydrade-app-state',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        onboarded: s.onboarded,
        logs: s.logs,
        dailyTotals: s.dailyTotals,
        unlockedBadges: s.unlockedBadges,
        totalDrinks: s.totalDrinks,
        settings: s.settings,
      }),
      // Deep-merge settings so users upgrading from an older build inherit defaults
      // for newly added keys (e.g. vibrationEnabled, soundUri) instead of undefined.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<WaterState>;
        return {
          ...current,
          ...p,
          settings: { ...current.settings, ...(p.settings ?? {}) },
        };
      },
    }
  )
);

/** Evaluate and unlock any newly earned badges. */
function evaluateBadges(
  set: (partial: Partial<WaterState>) => void,
  get: () => WaterState
) {
  const state = get();
  const { dailyTotals, settings, totalDrinks, logs } = state;
  const goal = settings.goalMl;
  const today = dayKey();
  const todayTotal = dailyTotals[today] ?? 0;
  const streak = computeStreak(dailyTotals, goal);
  const unlocked = { ...state.unlockedBadges };
  const now = Date.now();

  const unlock = (id: BadgeId, condition: boolean) => {
    if (condition && !unlocked[id]) unlocked[id] = now;
  };

  unlock('first-sip', totalDrinks >= 1);
  unlock('goal-getter', todayTotal >= goal);
  unlock('streak-3', streak >= 3);
  unlock('streak-7', streak >= 7);
  unlock('streak-30', streak >= 30);
  unlock('overflow', todayTotal >= goal * 1.5);
  unlock('hydration-hero', totalDrinks >= 100);
  const drankEarly = logs.some((l) => l.day === today && new Date(l.at).getHours() < 8);
  unlock('early-bird', drankEarly);

  if (Object.keys(unlocked).length !== Object.keys(state.unlockedBadges).length) {
    set({ unlockedBadges: unlocked });
  }
}

/** Weekly chart data: last 7 days, oldest first. Memoised on the stable totals ref. */
export function useWeeklyData() {
  const dailyTotals = useWaterStore((s) => s.dailyTotals);
  return useMemo(
    () => lastNDays(7).map((key) => ({ key, total: dailyTotals[key] ?? 0 })),
    [dailyTotals]
  );
}
