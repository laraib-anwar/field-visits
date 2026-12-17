import type { Outcome, Visit } from './types';

export function newVisit(
  shopName: string,
  outcome: Outcome,
  note: string,
  now: number,
): Visit {
  return {
    id: `${now}-${Math.random().toString(36).slice(2, 10)}`,
    shopName: shopName.trim(),
    outcome,
    note: note.trim(),
    createdAt: now,
    syncStatus: 'pending',
    attempts: 0,
    nextAttemptAt: now,
  };
}

/** Visits logged on the same calendar day as `now`, newest first. */
export function todaysVisits(visits: Visit[], now: number): Visit[] {
  const day = new Date(now).toDateString();
  return visits
    .filter((v) => new Date(v.createdAt).toDateString() === day)
    .sort((a, b) => b.createdAt - a.createdAt);
}
