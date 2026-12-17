import { backoffDelay, mergeSynced, syncVisits, MAX_DELAY_MS } from './sync';
import { newVisit, todaysVisits } from './visits';
import type { Visit } from './types';

const T0 = new Date(2026, 11, 17, 10, 0, 0).getTime();

function visit(name: string, at = T0): Visit {
  return newVisit(name, 'Order placed', '', at);
}

const ok = async () => {};
const fail = async () => {
  throw new Error('No signal');
};

describe('syncVisits', () => {
  it('marks a visit synced when the send succeeds', async () => {
    const [v] = await syncVisits([visit('Ali Store')], ok, T0);
    expect(v.syncStatus).toBe('synced');
    expect(v.lastError).toBeUndefined();
  });

  it('keeps a failed visit pending and schedules a retry', async () => {
    const [v] = await syncVisits([visit('Ali Store')], fail, T0);
    expect(v.syncStatus).toBe('pending');
    expect(v.attempts).toBe(1);
    expect(v.nextAttemptAt).toBe(T0 + 2_000);
    expect(v.lastError).toBe('No signal');
  });

  it('does not retry before the backoff time, then retries and succeeds', async () => {
    const send = jest.fn(fail);
    let list = await syncVisits([visit('Ali Store')], send, T0);

    list = await syncVisits(list, send, T0 + 1_000); // too early
    expect(send).toHaveBeenCalledTimes(1);

    list = await syncVisits(list, ok, T0 + 2_000); // due now
    expect(list[0].syncStatus).toBe('synced');
  });

  it('force retries even when the backoff time has not passed', async () => {
    let list = await syncVisits([visit('Ali Store')], fail, T0);
    list = await syncVisits(list, ok, T0 + 1, true);
    expect(list[0].syncStatus).toBe('synced');
  });

  it('never sends a visit that is already synced', async () => {
    const send = jest.fn(ok);
    const list = await syncVisits([visit('Ali Store')], send, T0);
    await syncVisits(list, send, T0 + 5_000, true);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('sends oldest first and one failure does not block the rest', async () => {
    const order: string[] = [];
    const send = async (v: Visit) => {
      order.push(v.shopName);
      if (v.shopName === 'B') throw new Error('Request timed out');
    };
    const list = await syncVisits(
      [visit('C', T0 + 2), visit('A', T0), visit('B', T0 + 1)],
      send,
      T0 + 10,
    );
    expect(order).toEqual(['A', 'B', 'C']);
    expect(list.map((v) => [v.shopName, v.syncStatus])).toEqual([
      ['C', 'synced'],
      ['A', 'synced'],
      ['B', 'pending'],
    ]);
  });
});

describe('backoffDelay', () => {
  it('doubles each attempt and is capped', () => {
    expect([1, 2, 3, 4].map(backoffDelay)).toEqual([2_000, 4_000, 8_000, 16_000]);
    expect(backoffDelay(30)).toBe(MAX_DELAY_MS);
  });
});

describe('mergeSynced', () => {
  it('keeps a visit that was logged while a sync was running', async () => {
    const first = visit('A');
    const synced = await syncVisits([first], ok, T0);
    const loggedMeanwhile = visit('B', T0 + 5);
    const merged = mergeSynced([loggedMeanwhile, first], synced);
    expect(merged.map((v) => [v.shopName, v.syncStatus])).toEqual([
      ['B', 'pending'],
      ['A', 'synced'],
    ]);
  });
});

describe('todaysVisits', () => {
  it('shows only visits from today, newest first', () => {
    const yesterday = visit('Old', T0 - 24 * 60 * 60 * 1000);
    const list = todaysVisits([visit('A', T0), yesterday, visit('B', T0 + 60_000)], T0 + 120_000);
    expect(list.map((v) => v.shopName)).toEqual(['B', 'A']);
  });
});
