export const OUTCOMES = [
  'Order placed',
  'No order',
  'Shop closed',
  'Follow up',
] as const;

export type Outcome = (typeof OUTCOMES)[number];

export type SyncStatus = 'pending' | 'synced';

export type Visit = {
  id: string;
  shopName: string;
  outcome: Outcome;
  note: string;
  createdAt: number; // epoch ms, device clock
  syncStatus: SyncStatus;
  attempts: number; // failed sync attempts so far
  nextAttemptAt: number; // epoch ms; do not retry before this
  lastError?: string;
};
