"use client";

import { useState } from "react";
import { Checkbox } from "@/components/admin/Checkbox";
import { useEarlyInput } from "@/lib/early-input";

/** A yes/no choice; travels as "on" when ticked. */
export function CheckField({ name, label, initial }: { name: string; label: string; initial: boolean }) {
  const [on, setOn] = useState(initial);
  const box = useEarlyInput<HTMLLabelElement>((el) => setOn(!!el.querySelector("input")?.checked));
  return (
    <label ref={box} className="flex items-center gap-2">
      <Checkbox name={name} checked={on} onChange={(e) => setOn(e.target.checked)} />
      {label}
    </label>
  );
}
