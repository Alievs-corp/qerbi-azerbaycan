/** A narrow woven border of stepped diamonds (göl), in the site's green and yellow. Purely decorative. */
export function CarpetBand({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`carpet-band ${className}`} />;
}
