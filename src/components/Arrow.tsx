/** Arrow that slides out and back in when its parent `.group` or `.btn` is hovered. */
export function Arrow({ className = "" }: { className?: string }) {
  return (
    <span className={`arrow ${className}`} aria-hidden>
      <span>→</span>
      <span>→</span>
    </span>
  );
}
