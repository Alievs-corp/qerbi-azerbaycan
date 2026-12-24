"use client";

import { useEffect } from "react";
import { withBase } from "@/lib/base";

/** Tells the server that the site was opened; it decides whether this is a new visitor today. */
export function VisitPing() {
  useEffect(() => {
    fetch(withBase("/api/visit/"), { method: "POST" }).catch(() => {});
  }, []);
  return null;
}
