/** Gamification badge catalogue. Each badge has a deterministic unlock rule. */

export type BadgeId =
  | 'first-sip'
  | 'goal-getter'
  | 'streak-3'
  | 'streak-7'
  | 'streak-30'
  | 'overflow'
  | 'early-bird'
  | 'hydration-hero';

export type Badge = {
  id: BadgeId;
  title: string;
  description: string;
  icon: string; // emoji — lightweight, no asset pipeline needed
};

export const BADGES: Badge[] = [
  { id: 'first-sip', title: 'First Sip', description: 'Log your very first drink.', icon: '💧' },
  { id: 'goal-getter', title: 'Goal Getter', description: 'Hit your daily goal once.', icon: '🎯' },
  { id: 'streak-3', title: 'On a Roll', description: 'Hit your goal 3 days in a row.', icon: '🔥' },
  { id: 'streak-7', title: 'Week Warrior', description: 'Hit your goal 7 days in a row.', icon: '🏆' },
  { id: 'streak-30', title: 'Hydro Legend', description: 'Hit your goal 30 days in a row.', icon: '👑' },
  { id: 'overflow', title: 'Overflow', description: 'Drink 150% of your goal in a day.', icon: '🌊' },
  { id: 'early-bird', title: 'Early Bird', description: 'Log a drink before 8 AM.', icon: '🌅' },
  { id: 'hydration-hero', title: 'Hydration Hero', description: 'Log 100 drinks total.', icon: '🦸' },
];

export const BADGE_MAP: Record<BadgeId, Badge> = BADGES.reduce(
  (acc, b) => ({ ...acc, [b.id]: b }),
  {} as Record<BadgeId, Badge>
);
