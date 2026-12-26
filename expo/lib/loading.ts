import { useEffect, useState } from "react";

import { useHydrated } from "./store";

// How long a screen's placeholder stays on its first opening. The catalogue is on the phone today, so this stands in
// for the wait a real catalogue will have; a screen opened again is shown at once.
const FIRST_LOAD_MS = 700;
const loaded = new Set<string>();

/** False while a screen's content is still loading; the screen draws its skeleton until this turns true. */
export function useLoaded(screen: string): boolean {
  const hydrated = useHydrated();
  const [done, setDone] = useState(() => loaded.has(screen));
  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => {
      loaded.add(screen);
      setDone(true);
    }, FIRST_LOAD_MS);
    return () => clearTimeout(timer);
  }, [done, screen]);
  return hydrated && done;
}
