"use client";

import { useState } from "react";
import { useEarlyInput } from "@/lib/early-input";

/** A yes/no choice; travels as "on" when ticked. */
export function CheckField({ name, label, initial }: { name: string; label: string; initial: boolean }) {
  const [on, setOn] = useState(initial);
  const box = useEarlyInput<HTMLInputElement>((el) => setOn(el.checked));
  return (
    <label className="flex items-center gap-2">
      <input ref={box} type="checkbox" name={name} checked={on} onChange={(e) => setOn(e.target.checked)} className="size-4 accent-teal" />
      {label}
    </label>
  );
}
