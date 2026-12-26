import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { WATCH_TASK_GOAL, WATCH_TASK_REWARD, checkIn, dayKey, unlockEpisode, type Wallet } from "./coins";
import { getDrama } from "./dramas";

export type AppState = Wallet & {
  favorites: string[];
  /** The last episode opened of each drama, and when. */
  history: Record<string, { episode: number; at: number }>;
  /** True while the watch history is the example one the app starts with. */
  exampleHistory: boolean;
  /** Episodes opened today, for the daily watch task. */
  today: { day: string; watched: number; claimed: boolean };
  /** True once the first-launch introduction has been finished or skipped. */
  onboarded: boolean;
  /** The display name typed on the sign-up screen, kept on this phone; empty for a guest. */
  name: string;
};

const HOUR = 3_600_000;
const now = Date.now();
const yesterday = new Date(now - 24 * HOUR);

// What the app opens with: a viewer a few evenings in, so every shelf has something on it.
const initial: AppState = {
  coins: 120,
  unlocked: { "love-and-secrets": [10, 11] },
  lastCheckIn: dayKey(yesterday),
  streak: 3,
  favorites: ["crown-of-ash", "deal-before-dawn", "silent-bodyguard"],
  history: {
    "love-and-secrets": { episode: 11, at: now - 2 * HOUR },
    "deal-before-dawn": { episode: 6, at: now - 21 * HOUR },
    "midnight-heiress": { episode: 3, at: now - 46 * HOUR },
    "second-chance-chef": { episode: 9, at: now - 70 * HOUR },
  },
  exampleHistory: true,
  today: { day: dayKey(new Date(now)), watched: 1, claimed: false },
  onboarded: false,
  name: "",
};

const KEY = "shortflix.state.v1";
let state = initial;
const listeners = new Set<() => void>();

function set(next: AppState) {
  state = next;
  for (const notify of listeners) notify();
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

// False until the saved state has been read from the phone, so nothing decides on defaults too early.
let hydrated = false;

AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (raw) state = { ...initial, ...(JSON.parse(raw) as Partial<AppState>) };
  })
  .catch(() => {})
  .finally(() => {
    hydrated = true;
    for (const notify of listeners) notify();
  });

const readHydrated = () => hydrated;

/** Whether the saved state has been read from the phone yet. */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, readHydrated, readHydrated);
}

export function setName(name: string) {
  set({ ...state, name });
}

export function finishOnboarding() {
  if (!state.onboarded) set({ ...state, onboarded: true });
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
const read = () => state;

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, read, read);
}

export function getAppState(): AppState {
  return state;
}

/** Puts back an earlier state, for Undo. */
export function restore(snapshot: AppState) {
  set(snapshot);
}

export function toggleFavorite(id: string) {
  const saved = state.favorites.includes(id);
  set({ ...state, favorites: saved ? state.favorites.filter((f) => f !== id) : [id, ...state.favorites] });
}

function todayCount(s: AppState) {
  const day = dayKey(new Date());
  return s.today.day === day ? s.today : { day, watched: 0, claimed: false };
}

export function watchTask(s: AppState) {
  const t = todayCount(s);
  return { watched: Math.min(t.watched, WATCH_TASK_GOAL), claimed: t.claimed, ready: t.watched >= WATCH_TASK_GOAL && !t.claimed };
}

export function recordWatch(id: string, episode: number) {
  const t = todayCount(state);
  const same = state.history[id]?.episode === episode;
  set({
    ...state,
    history: { ...state.history, [id]: { episode, at: Date.now() } },
    today: same ? t : { ...t, watched: t.watched + 1 },
  });
}

/** True when the episode is watchable afterwards; false when the coins don't cover it. */
export function unlock(id: string, episode: number): boolean {
  const drama = getDrama(id);
  if (!drama) return false;
  const next = unlockEpisode(state, id, drama.free, episode);
  if (!next) return false;
  if (next !== state) set({ ...state, ...next });
  return true;
}

export function claimCheckIn(): boolean {
  const next = checkIn(state, new Date());
  if (!next) return false;
  set({ ...state, ...next });
  return true;
}

export function claimWatchTask(): boolean {
  if (!watchTask(state).ready) return false;
  set({ ...state, coins: state.coins + WATCH_TASK_REWARD, today: { ...todayCount(state), claimed: true } });
  return true;
}

export function clearHistory() {
  set({ ...state, history: {}, exampleHistory: false });
}
