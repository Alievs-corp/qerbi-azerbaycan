type Props = { text: string; as?: "h1" | "h2"; className?: string };

/** Section headline in the light serif. */
export function DisplayTitle({ text, as: Tag = "h2", className = "" }: Props) {
  return <Tag className={`display-title ${className}`}>{text}</Tag>;
}
