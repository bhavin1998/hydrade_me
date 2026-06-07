import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { syncService, SyncStatus } from '@/services/sync';
import { useTheme } from '@/theme/ThemeContext';

type SyncState = { status: SyncStatus; pending: number; lastSyncedAt: number | null };

/** Subscribe to the sync engine. */
export function useSyncState(): SyncState {
  const [state, setState] = useState<SyncState>({
    status: 'idle',
    pending: 0,
    lastSyncedAt: null,
  });
  useEffect(() => syncService.subscribe(setState), []);
  return state;
}

const LABELS: Record<SyncStatus, string> = {
  idle: 'Synced',
  syncing: 'Syncing…',
  offline: 'Offline',
  error: 'Retrying…',
};

/** Compact connectivity/sync pill for screen headers. */
export function SyncBadge() {
  const { colors, radius } = useTheme();
  const { status, pending } = useSyncState();

  const tone =
    status === 'offline'
      ? colors.warning
      : status === 'error'
        ? colors.danger
        : status === 'syncing'
          ? colors.accent
          : colors.success;

  const label = pending > 0 && status !== 'syncing' ? `${LABELS[status]} · ${pending}` : LABELS[status];

  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, borderColor: colors.border },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: tone }]} />
      <Text style={[styles.text, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: StyleSheet.hairlineWidth,
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  text: { fontSize: 12, fontWeight: '600' },
});
