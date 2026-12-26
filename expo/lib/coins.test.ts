import { describe, expect, test } from "bun:test";

import { CHECK_IN_REWARD, EPISODE_COST, canWatch, checkIn, unlockEpisode, type Wallet } from "./coins";

const wallet = (over: Partial<Wallet> = {}): Wallet => ({ coins: 40, unlocked: {}, lastCheckIn: null, streak: 0, ...over });

describe("episodes", () => {
  test("free episodes need no coins, later ones are locked", () => {
    expect(canWatch(wallet(), "a", 10, 10)).toBe(true);
    expect(canWatch(wallet(), "a", 10, 11)).toBe(false);
  });

  test("unlocking a locked episode costs 15 coins and opens only that episode", () => {
    const next = unlockEpisode(wallet(), "a", 10, 11);
    expect(next?.coins).toBe(40 - EPISODE_COST);
    expect(canWatch(next!, "a", 10, 11)).toBe(true);
    expect(canWatch(next!, "a", 10, 12)).toBe(false);
    expect(canWatch(next!, "b", 10, 11)).toBe(false);
  });

  test("an episode is never paid for twice, and a free one is never charged", () => {
    const once = unlockEpisode(wallet(), "a", 10, 11)!;
    expect(unlockEpisode(once, "a", 10, 11)?.coins).toBe(once.coins);
    expect(unlockEpisode(wallet(), "a", 10, 3)?.coins).toBe(40);
  });

  test("too few coins unlocks nothing", () => {
    expect(unlockEpisode(wallet({ coins: 14 }), "a", 10, 11)).toBeNull();
  });
});

describe("daily check-in", () => {
  const today = new Date(2026, 11, 26);

  test("pays 20 coins once per day", () => {
    const first = checkIn(wallet(), today)!;
    expect(first.coins).toBe(40 + CHECK_IN_REWARD);
    expect(checkIn(first, today)).toBeNull();
  });

  test("streak continues from yesterday and restarts after a gap", () => {
    expect(checkIn(wallet({ lastCheckIn: "2026-12-25", streak: 3 }), today)?.streak).toBe(4);
    expect(checkIn(wallet({ lastCheckIn: "2026-12-23", streak: 3 }), today)?.streak).toBe(1);
  });
});
