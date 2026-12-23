"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** This year by the visitor's clock. Pages are built ahead of time, so the year they were built in would go stale. */
export function CurrentYear({ built }: { built: number }) {
  return useSyncExternalStore(never, () => new Date().getFullYear(), () => built);
}
