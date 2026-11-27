type OrbitGlyphProps = {
  className?: string;
  animated?: boolean;
};

/**
 * A decorative orbital chart — hairlines, ticks and one violet arc.
 * It is drawn from scratch (unlike the supplied crest, which is never redrawn).
 */
export function OrbitGlyph({ className, animated = false }: OrbitGlyphProps) {
  return (
    <svg viewBox="0 0 600 600" fill="none" aria-hidden="true" className={className}>
      <g
        data-orbit-outer={animated ? "" : undefined}
        stroke="currentColor"
        strokeWidth="1"
      >
        <circle cx="300" cy="300" r="297" strokeOpacity="0.12" />
        <circle cx="300" cy="300" r="280" strokeOpacity="0.22" strokeDasharray="1 9" />
        <path d="M300 0v14M300 586v14M0 300h14M586 300h14" strokeOpacity="0.5" />
        <path
          d="M300 30a270 270 0 0 1 190.9 79.1"
          stroke="var(--color-violet)"
          strokeOpacity="0.5"
        />
        <path
          d="M300 570a270 270 0 0 1-190.9-79.1"
          stroke="var(--color-violet)"
          strokeOpacity="0.22"
        />
      </g>

      <g data-orbit-inner={animated ? "" : undefined} stroke="currentColor">
        <circle cx="300" cy="300" r="226" strokeOpacity="0.1" />
        <ellipse
          cx="300"
          cy="300"
          rx="292"
          ry="106"
          transform="rotate(-28 300 300)"
          stroke="var(--color-violet)"
          strokeOpacity="0.24"
        />
        <circle cx="300" cy="300" r="212" strokeOpacity="0.18" strokeDasharray="2 12" />
      </g>

      <g fill="currentColor">
        <circle cx="300" cy="74" r="1.5" opacity="0.5" />
        <circle cx="526" cy="300" r="1.5" opacity="0.3" />
        <circle cx="300" cy="526" r="1.5" opacity="0.3" />
        <circle cx="74" cy="300" r="1.5" opacity="0.3" />
      </g>
      <circle cx="518" cy="164" r="2.5" fill="var(--color-violet)" opacity="0.9" />
    </svg>
  );
}
