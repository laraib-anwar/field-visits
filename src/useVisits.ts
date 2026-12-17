import { useCallback, useEffect, useRef, useState } from 'react';
import { isOnline, postVisit, setOnline } from './api';
import { loadVisits, saveVisits } from './storage';
import { mergeSynced, syncVisits } from './sync';
import type { Outcome, Visit } from './types';
import { newVisit } from './visits';

const SYNC_TICK_MS = 2_000;

/**
 * Owns the visit list. The phone's storage is the source of truth:
 * every change is written to disk first, and syncing happens afterwards
 * in the background.
 */
export function useVisits() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [online, setOnlineState] = useState(isOnline());

  const latest = useRef<Visit[]>([]);
  const running = useRef(false);

  const commit = useCallback(async (next: Visit[]) => {
    latest.current = next;
    setVisits(next);
    await saveVisits(next);
  }, []);

  const sync = useCallback(
    async (force = false) => {
      if (running.current) return;
      const now = Date.now();
      const hasWork = latest.current.some(
        (v) => v.syncStatus === 'pending' && (force || v.nextAttemptAt <= now),
      );
      if (!hasWork) return;

      running.current = true;
      setSyncing(true);
      try {
        const result = await syncVisits(latest.current, postVisit, now, force);
        // Merge, because a visit may have been logged while we were sending.
        await commit(mergeSynced(latest.current, result));
      } finally {
        running.current = false;
        setSyncing(false);
      }
    },
    [commit],
  );

  useEffect(() => {
    loadVisits().then((stored) => {
      latest.current = stored;
      setVisits(stored);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!loaded) return;
    sync();
    const timer = setInterval(() => sync(), SYNC_TICK_MS);
    return () => clearInterval(timer);
  }, [loaded, sync]);

  const addVisit = useCallback(
    async (shopName: string, outcome: Outcome, note: string) => {
      const visit = newVisit(shopName, outcome, note, Date.now());
      await commit([visit, ...latest.current]);
      sync();
    },
    [commit, sync],
  );

  const toggleOnline = useCallback(() => {
    const next = !isOnline();
    setOnline(next);
    setOnlineState(next);
    if (next) sync(true); // signal is back: retry everything right away
  }, [sync]);

  const retryNow = useCallback(() => sync(true), [sync]);

  return { visits, loaded, syncing, online, addVisit, toggleOnline, retryNow };
}
