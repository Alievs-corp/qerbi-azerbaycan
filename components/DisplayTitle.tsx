import { Letters } from "./Letters";

type Props = { text: string; as?: "h1" | "h2"; className?: string };

/** Section headline in grotesk capitals. */
export function DisplayTitle({ text, as: Tag = "h2", className = "" }: Props) {
  return <Tag data-reveal="letters" aria-label={text} className={`display-title ${className}`}><Letters text={text} /></Tag>;
}
