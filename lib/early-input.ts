import { useEffectEvent, useLayoutEffect, useRef } from "react";

/**
 * On a slow connection people type before the script has arrived. React does not know of that text, and the first change to
 * any field would put the old values back. `adopt` gets the element once, as it comes alive, to take over what is in it.
 */
export function useEarlyInput<T extends HTMLElement>(adopt: (el: T) => void) {
  const ref = useRef<T>(null);
  const take = useEffectEvent(adopt);
  useLayoutEffect(() => { if (ref.current) take(ref.current); }, []);
  return ref;
}

/** What the form's fields of these names hold right now. */
export function typedValues(form: HTMLFormElement, names: readonly string[]): Record<string, string> {
  const data = new FormData(form);
  return Object.fromEntries(names.filter((n) => data.has(n)).map((n) => [n, String(data.get(n))]));
}
