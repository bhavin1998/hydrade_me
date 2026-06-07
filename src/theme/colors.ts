/**
 * Hydrade Me — colour palette.
 * Clean, refreshing blue scale + semantic tokens for light and dark mode.
 */

// Brand blue scale (50 -> 950).
export const blue = {
  50: '#F0F9FF',
  100: '#E0F2FE',
  200: '#BAE6FD',
  300: '#7DD3FC',
  400: '#38BDF8',
  500: '#0EA5E9', // primary
  600: '#0284C7',
  700: '#0369A1',
  800: '#075985',
  900: '#0C4A6E',
  950: '#082F49',
};

export type ThemeColors = {
  primary: string;
  primarySoft: string;
  primaryMuted: string;
  accent: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  card: string;
  border: string;
  text: string;
  textMuted: string;
  textInverse: string;
  success: string;
  warning: string;
  danger: string;
  track: string; // progress ring/track background
  shadow: string;
};

export const lightColors: ThemeColors = {
  primary: blue[500],
  primarySoft: blue[100],
  primaryMuted: blue[50],
  accent: blue[400],
  background: '#F7FBFE',
  surface: '#FFFFFF',
  surfaceAlt: blue[50],
  card: '#FFFFFF',
  border: '#E2ECF3',
  text: '#0B1F2A',
  textMuted: '#5A7184',
  textInverse: '#FFFFFF',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  track: blue[100],
  shadow: '#0C4A6E',
};

export const darkColors: ThemeColors = {
  primary: blue[400],
  primarySoft: 'rgba(56,189,248,0.16)',
  primaryMuted: 'rgba(56,189,248,0.08)',
  accent: blue[300],
  background: '#06141B',
  surface: '#0C212C',
  surfaceAlt: '#0F2A38',
  card: '#102A38',
  border: '#1C3C4C',
  text: '#EAF4FA',
  textMuted: '#8FA9B8',
  textInverse: '#06141B',
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  track: '#16323F',
  shadow: '#000000',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  pill: 999,
};

export const typography = {
  display: { fontSize: 40, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 26, fontWeight: '700' as const, letterSpacing: -0.3 },
  heading: { fontSize: 20, fontWeight: '700' as const },
  body: { fontSize: 16, fontWeight: '500' as const },
  label: { fontSize: 14, fontWeight: '600' as const },
  caption: { fontSize: 12, fontWeight: '500' as const, letterSpacing: 0.2 },
};
