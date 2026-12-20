type Props = { text: string; as?: "h1" | "h2"; tone?: "light" | "dark"; className?: string };

/** Big headline in heavy, tightly set sans. */
export function DisplayTitle({ text, as: Tag = "h2", tone = "light", className = "" }: Props) {
  return <Tag className={`display-title ${tone === "dark" ? "text-ink" : "text-chamomile"} ${className}`}>{text}</Tag>;
}
