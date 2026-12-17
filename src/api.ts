import type { Visit } from './types';

/**
 * Local stub standing in for the real server.
 *
 * - Fails every call while the simulated network is off.
 * - Fails about 1 call in 3 while it is on, like a weak signal.
 * - Idempotent by visit id, so a retry after a lost response
 *   never creates a duplicate.
 */
const received = new Map<string, Visit>();
let online = true;

export function setOnline(value: boolean): void {
  online = value;
}

export function isOnline(): boolean {
  return online;
}

export const FLAKY_FAILURE_RATE = 1 / 3;

export async function postVisit(visit: Visit): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  if (!online) throw new Error('No signal');
  if (Math.random() < FLAKY_FAILURE_RATE) throw new Error('Request timed out');
  received.set(visit.id, visit);
}
