import NetInfo from '@react-native-community/netinfo';

import { storage, StorageKeys } from './storage';

/**
 * Offline-first sync engine.
 *
 * Every mutation (drink logged / removed, goal changed) is appended to a durable
 * queue in AsyncStorage. The queue is flushed to the backend whenever a network
 * connection is available. If the device is offline the items simply wait — the
 * UI never blocks on the network.
 *
 * The backend call here is a mock (`pushBatch`). Point `API_URL` at a real
 * endpoint to go live; the queue / retry / connectivity plumbing stays the same.
 */

export type SyncOp = 'log' | 'remove' | 'goal';

export type SyncItem = {
  id: string;
  op: SyncOp;
  payload: Record<string, unknown>;
  createdAt: number;
  attempts: number;
};

export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'error';

type Listener = (state: { status: SyncStatus; pending: number; lastSyncedAt: number | null }) => void;

// Point this at your backend's `POST /sync` endpoint to go live.
// Leave as null to run in mock mode (every batch is accepted locally).
const API_URL: string | null = null;
const MAX_ATTEMPTS = 5;

class SyncService {
  private queue: SyncItem[] = [];
  private status: SyncStatus = 'idle';
  private lastSyncedAt: number | null = null;
  private online = true;
  private listeners = new Set<Listener>();
  private flushing = false;
  private started = false;

  async start() {
    if (this.started) return;
    this.started = true;

    this.queue = (await storage.get<SyncItem[]>(StorageKeys.syncQueue)) ?? [];

    NetInfo.addEventListener((state) => {
      const online = Boolean(state.isConnected && state.isInternetReachable !== false);
      const wasOffline = !this.online;
      this.online = online;
      if (!online) this.setStatus('offline');
      else if (wasOffline) this.flush(); // connection restored — drain the queue
      this.emit();
    });

    const net = await NetInfo.fetch();
    this.online = Boolean(net.isConnected && net.isInternetReachable !== false);
    this.flush();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot());
    return () => this.listeners.delete(listener);
  }

  /** Queue a mutation for eventual delivery. Returns immediately. */
  async enqueue(op: SyncOp, payload: Record<string, unknown>) {
    const item: SyncItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      op,
      payload,
      createdAt: Date.now(),
      attempts: 0,
    };
    this.queue.push(item);
    await this.persist();
    this.emit();
    this.flush();
  }

  /** Attempt to deliver every queued item. No-op while offline or already running. */
  async flush() {
    if (this.flushing || !this.online || this.queue.length === 0) return;
    this.flushing = true;
    this.setStatus('syncing');

    try {
      while (this.queue.length > 0 && this.online) {
        const batch = this.queue.slice(0, 25);
        const ok = await this.pushBatch(batch);
        if (!ok) {
          batch.forEach((item) => (item.attempts += 1));
          // Drop items that exhausted retries so the queue can't wedge forever.
          this.queue = this.queue.filter((item) => item.attempts < MAX_ATTEMPTS);
          await this.persist();
          this.setStatus('error');
          this.flushing = false;
          return;
        }
        const ids = new Set(batch.map((b) => b.id));
        this.queue = this.queue.filter((item) => !ids.has(item.id));
        await this.persist();
      }
      this.lastSyncedAt = Date.now();
      this.setStatus(this.online ? 'idle' : 'offline');
    } finally {
      this.flushing = false;
      this.emit();
    }
  }

  getPending() {
    return this.queue.length;
  }

  private async pushBatch(batch: SyncItem[]): Promise<boolean> {
    // Mock mode: pretend the server accepted the batch after a short delay.
    if (!API_URL) {
      await new Promise<void>((r) => setTimeout(() => r(), 400));
      return true;
    }
    try {
      const res = await fetch(`${API_URL}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: batch }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  private async persist() {
    await storage.set(StorageKeys.syncQueue, this.queue);
  }

  private setStatus(status: SyncStatus) {
    this.status = status;
    this.emit();
  }

  private snapshot() {
    return { status: this.status, pending: this.queue.length, lastSyncedAt: this.lastSyncedAt };
  }

  private emit() {
    const snap = this.snapshot();
    this.listeners.forEach((l) => l(snap));
  }
}

export const syncService = new SyncService();
