type Props = { text: string; as?: "h1" | "h2"; className?: string };

/** Section headline in grotesk capitals. */
export function DisplayTitle({ text, as: Tag = "h2", className = "" }: Props) {
  return <Tag data-reveal="wipe" className={`display-title ${className}`}>{text}</Tag>;
}
