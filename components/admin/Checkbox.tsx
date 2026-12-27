import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"input">, "type" | "ref" | "className"> & { checked: boolean };

/**
 * A controlled checkbox that keeps its tick when a save is refused. React resets a form after its action, which returns every
 * box to its default, and unlike for text it does not keep that default up to date.
 */
export function Checkbox(props: Props) {
  return <input {...props} type="checkbox" ref={(el) => { if (el) el.defaultChecked = props.checked; }} className="size-4 accent-teal" />;
}
