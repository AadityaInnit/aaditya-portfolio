"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}
const getTheme = (): Theme => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");

/** Current theme from <html data-theme>; null during server rendering. */
export function useTheme(): Theme | null {
  return useSyncExternalStore(subscribe, getTheme, () => null);
}
