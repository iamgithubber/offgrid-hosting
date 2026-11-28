/**
 * A restrained Instagram glyph drawn in the site's 1px technical line weight.
 * Kept local because the installed Lucide major no longer ships brand icons.
 */
export function InstagramGlyph({
  size = 16,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="12" height="12" rx="3.6" />
      <circle cx="8" cy="8" r="3" />
      <circle cx="11.5" cy="4.5" r="0.55" fill="currentColor" stroke="none" />
    </svg>
  );
}
