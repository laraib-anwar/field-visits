import type { Visit } from './types';

export const BASE_DELAY_MS = 2_000;
export const MAX_DELAY_MS = 60_000;

/** Wait before retry number `attempts`: 2s, 4s, 8s ... capped at 60s. */
export function backoffDelay(attempts: number): number {
  return Math.min(BASE_DELAY_MS * 2 ** Math.max(attempts - 1, 0), MAX_DELAY_MS);
}

export function isDue(visit: Visit, now: number): boolean {
  return visit.syncStatus === 'pending' && visit.nextAttemptAt <= now;
}

export type SendFn = (visit: Visit) => Promise<void>;

/**
 * Try to send every pending visit that is due. Oldest first, one at a time,
 * so the server sees visits in the order the agent logged them.
 *
 * Pure with respect to its inputs: returns a new list and never throws.
 * A failed visit stays pending and gets a later nextAttemptAt.
 * `force` ignores the backoff wait (used by the "Retry now" button).
 */
export async function syncVisits(
  visits: Visit[],
  send: SendFn,
  now: number,
  force = false,
): Promise<Visit[]> {
  const due = visits
    .filter((v) => (force ? v.syncStatus === 'pending' : isDue(v, now)))
    .sort((a, b) => a.createdAt - b.createdAt);

  const updated = new Map<string, Visit>();
  for (const visit of due) {
    try {
      await send(visit);
      updated.set(visit.id, {
        ...visit,
        syncStatus: 'synced',
        lastError: undefined,
      });
    } catch (err) {
      const attempts = visit.attempts + 1;
      updated.set(visit.id, {
        ...visit,
        attempts,
        nextAttemptAt: now + backoffDelay(attempts),
        lastError: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return visits.map((v) => updated.get(v.id) ?? v);
}

/**
 * Merge sync results into the latest list. Visits logged while a sync was
 * running are kept; only visits the sync touched are replaced.
 */
export function mergeSynced(current: Visit[], synced: Visit[]): Visit[] {
  const byId = new Map(synced.map((v) => [v.id, v]));
  return current.map((v) => byId.get(v.id) ?? v);
}
