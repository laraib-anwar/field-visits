# Field Visits

A small offline-first app for a field agent who visits shops all day with patchy signal.
Log a visit, see today's visits, and nothing is lost when the network drops.

Built with React Native (Expo) and TypeScript.


## Run it

```bash
npm install
npm start
```

Then press `i` for the iOS simulator, `a` for the Android emulator, or `w` for the browser.
Node 20 or newer.

```bash
npm test          # sync and retry logic
npm run typecheck
```

## What it does

- **Two screens.** Today's visits, and a form to log one (shop name, outcome, note).
- **Saved on the phone.** Every visit is written to device storage before anything else
  happens, so it is still there after the app restarts.
- **Sync status on every visit.** Each row shows `Synced` or `Not synced`, and for a
  failed one, the last error and how many times it was tried.
- **Retry.** Failed visits retry on their own with backoff (2s, 4s, 8s, up to 60s).
  "Retry now" skips the wait.

## Try the offline path

The server is a local stub, so there is a **Signal** switch in the top right to stand in
for the network.

1. Turn the signal off and log a visit. It appears as `Not synced`.
2. Close and reopen the app (or reload the page). The visit is still there.
3. Turn the signal back on. It retries straight away and flips to `Synced`.

Even with signal on, the stub fails about one call in three, so you will see retries
happen without touching the switch.

## How it fits together

```
App.tsx                      picks which of the two screens to show
src/useVisits.ts             owns the list: load, save, add, background sync loop
src/sync.ts                  sync and retry rules, no React, no storage (tested)
src/visits.ts                create a visit, filter to today
src/storage.ts               read/write the list with AsyncStorage
src/api.ts                   the fake endpoint
src/screens/                 VisitListScreen, LogVisitScreen
src/sync.test.ts             tests
```

Decisions worth knowing about:

- **Local storage is the source of truth.** Saving a visit never waits for the network.
  Sync runs afterwards in the background and only updates the status.
- **The sync rules are a plain function.** `syncVisits(visits, send, now)` takes the send
  function and the clock as arguments, so the tests run without timers, mocks of the
  network, or a device.
- **Retries are safe to repeat.** Each visit gets its id on the phone, and the stub
  treats a repeated id as the same visit, so a retry after a lost response cannot create
  a duplicate.
- **A visit logged during a sync is not lost.** Sync results are merged into the latest
  list instead of replacing it. There is a test for this.
- **No navigation library.** With two screens, a single piece of state is easier to
  follow than a router.

## What I checked

- 9 unit tests: success, failure, backoff timing, forced retry, no resend of synced
  visits, ordering, one failure not blocking others, the merge case, and the today filter.
- By hand in the browser build: logged a visit with signal off, reloaded, confirmed it
  was still there, and watched it sync after signal came back.
- Not checked: I ran the web build only, not an iOS or Android emulator.

## What I'd do next

1. **Use the real network state.** The Signal switch is a stand-in. With a real endpoint
   I would listen to connectivity (NetInfo) and sync the moment signal returns, and run
   sync as a background task so it works with the app closed.
2. **Move storage to SQLite.** The whole list is rewritten as one JSON value on each
   change. That is fine for a day of visits but not for months of them.
3. Stretches I skipped: the shop-front photo and the screen recording.
