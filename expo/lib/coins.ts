// The coin rules: what an episode costs, what a daily check-in pays, and who may watch what.

export const EPISODE_COST = 15;
export const CHECK_IN_REWARD = 20;
export const WATCH_TASK_GOAL = 3;
export const WATCH_TASK_REWARD = 10;

export type Wallet = {
  coins: number;
  /** Paid-for episode numbers, by drama id. */
  unlocked: Record<string, number[]>;
  /** Day of the last check-in as YYYY-MM-DD, or null before the first one. */
  lastCheckIn: string | null;
  streak: number;
};

export function dayKey(date: Date): string {
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

/** The first `freeEpisodes` of a drama are free; later ones must be unlocked. */
export function canWatch(wallet: Wallet, dramaId: string, freeEpisodes: number, episode: number): boolean {
  return episode <= freeEpisodes || (wallet.unlocked[dramaId] ?? []).includes(episode);
}

/** Pays for one episode. Returns the same wallet when it is already watchable, or null when the coins don't cover it. */
export function unlockEpisode(wallet: Wallet, dramaId: string, freeEpisodes: number, episode: number): Wallet | null {
  if (canWatch(wallet, dramaId, freeEpisodes, episode)) return wallet;
  if (wallet.coins < EPISODE_COST) return null;
  return {
    ...wallet,
    coins: wallet.coins - EPISODE_COST,
    unlocked: { ...wallet.unlocked, [dramaId]: [...(wallet.unlocked[dramaId] ?? []), episode] },
  };
}

export function checkedInToday(wallet: Wallet, today: Date): boolean {
  return wallet.lastCheckIn === dayKey(today);
}

/** Pays the daily reward once per day; the streak grows only when yesterday was checked in too. Null when already done today. */
export function checkIn(wallet: Wallet, today: Date): Wallet | null {
  if (checkedInToday(wallet, today)) return null;
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const streak = wallet.lastCheckIn === dayKey(yesterday) ? wallet.streak + 1 : 1;
  return { ...wallet, coins: wallet.coins + CHECK_IN_REWARD, lastCheckIn: dayKey(today), streak };
}
