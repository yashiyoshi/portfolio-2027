"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** This is the 2027 site, so it never shows an earlier year. */
const FIRST_YEAR = 2027;

/** Shows the year the page was built, then corrects it in the browser if that has passed. */
export function CurrentYear({ builtIn }: { builtIn: number }) {
  return useSyncExternalStore(
    subscribe,
    () => Math.max(FIRST_YEAR, new Date().getFullYear()),
    () => Math.max(FIRST_YEAR, builtIn),
  );
}
