"use client";

import { useEffect, useRef } from "react";
import { BrandMark } from "@/components/brand/Logo";
import { OrbitGlyph } from "@/components/ui/OrbitGlyph";

/**
 * The final resting place for the site-wide LivingSignal crest. The static
 * target is intentionally kept separate from the mark so the convergence
 * maths never fights the very subtle pointer parallax.
 */
export function InvitationSymbol() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const section = root?.closest("section");
    if (!root || !section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;

    const reset = () => {
      cancelAnimationFrame(frame);
      root.style.setProperty("--invite-x", "0px");
      root.style.setProperty("--invite-y", "0px");
    };

    const onPointerMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const x = Math.max(
          -1,
          Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2),
        );
        const y = Math.max(
          -1,
          Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2),
        );

        root.style.setProperty("--invite-x", `${(x * 5).toFixed(2)}px`);
        root.style.setProperty("--invite-y", `${(y * 4).toFixed(2)}px`);
      });
    };

    section.addEventListener("pointermove", onPointerMove);
    section.addEventListener("pointerleave", reset);

    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <div ref={rootRef} className="invitation-symbol" aria-hidden="true">
      <div className="invitation-symbol__aura" />
      <div className="invitation-symbol__orbit-drift">
        <div className="invitation-symbol__orbit-spin">
          <OrbitGlyph className="h-full w-full text-bone" />
        </div>
      </div>
      <span data-signal-target className="invitation-symbol__target">
        <span className="invitation-symbol__mark">
          <BrandMark
            className="h-14 w-auto md:h-20"
            sizes="(max-width: 767px) 140px, 180px"
          />
        </span>
      </span>
      <span className="invitation-symbol__pulse" />
    </div>
  );
}
