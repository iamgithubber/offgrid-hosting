"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BrandMark } from "@/components/brand/Logo";

gsap.registerPlugin(ScrollTrigger);

const SIGNAL_SECTIONS = [
  { id: "events", offset: 0 },
  { id: "sound", offset: 4 },
  { id: "about", offset: -2 },
  { id: "artists", offset: 3 },
  { id: "instagram", offset: 0 },
] as const;

const SIGNAL_FRACTIONS = [0.02, 0.25, 0.48, 0.71, 0.94] as const;
const SIGNAL_ROTATIONS = [-1.5, 1.5, -1, 2, 0] as const;

/**
 * Persistent Offgrid signal. The cinematic opening owns the first chapter;
 * from EVENTS onward this single crest beacon tracks active sections in the
 * gutter, then converges into the Final Invitation emblem. It never overlaps
 * content and never triggers React state on scroll.
 */
export function LivingSignal() {
  const rootRef = useRef<HTMLDivElement>(null);
  const axisRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = rootRef.current;
    const axis = axisRef.current;
    const marker = markerRef.current;
    const progress = progressRef.current;

    if (!root || !axis || !marker) return;

    const ctx = gsap.context(() => {
      const state = { active: -1, converging: false, heroVisible: false };
      const isWide = () => window.matchMedia("(min-width: 1024px)").matches;

      const positions = () => {
        const height = axis.offsetHeight;
        return SIGNAL_FRACTIONS.map((fraction, index) => ({
          x: isWide() ? SIGNAL_SECTIONS[index].offset : 0,
          y: fraction * height,
        }));
      };

      const ticks = Array.from(root.querySelectorAll<HTMLElement>("[data-signal-tick]"));
      const fadeElements = Array.from(
        root.querySelectorAll<HTMLElement>("[data-signal-fade]"),
      );

      gsap.set(marker, {
        xPercent: 50,
        yPercent: -50,
        x: 0,
        y: SIGNAL_FRACTIONS[0] * axis.offsetHeight,
        scale: 1,
        rotation: 0,
        opacity: 1,
      });
      gsap.set(root, { opacity: 0 });

      const activate = (index: number) => {
        if (state.converging) return;
        const position = positions()[index];
        if (!position) return;

        state.active = index;
        gsap.to(root, {
          opacity: 1,
          duration: 0.45,
          ease: "power1.out",
          overwrite: "auto",
        });
        gsap.to(marker, {
          x: position.x,
          y: position.y,
          rotation: SIGNAL_ROTATIONS[index] ?? 0,
          scale: 1,
          duration: 0.9,
          ease: "power3.inOut",
          overwrite: "auto",
        });
        ticks.forEach((tick, tickIndex) => {
          tick.classList.toggle("is-active", tickIndex === index);
        });
      };

      const hide = () => {
        if (state.converging) return;
        gsap.to(root, {
          opacity: 0,
          duration: 0.35,
          ease: "power1.out",
          overwrite: "auto",
        });
      };

      const observerMargins = "-42% 0px -52% 0px";
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const index = SIGNAL_SECTIONS.findIndex(
              (section) => section.id === entry.target.id,
            );
            if (index >= 0) activate(index);
          }
        },
        { rootMargin: observerMargins, threshold: 0 },
      );

      SIGNAL_SECTIONS.forEach(({ id }) => {
        const section = document.getElementById(id);
        if (section) sectionObserver.observe(section);
      });

      const hero = document.querySelector("[data-hero]");
      const heroObserver = hero
        ? new IntersectionObserver(
            (entries) => {
              state.heroVisible = entries.some((entry) => entry.isIntersecting);
              if (state.heroVisible) hide();
            },
            { rootMargin: observerMargins, threshold: 0 },
          )
        : null;
      if (hero && heroObserver) heroObserver.observe(hero);

      const setProgress = (value: number) => {
        if (progress) progress.style.transform = `scaleY(${value})`;
      };

      const progressTrigger = ScrollTrigger.create({
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => setProgress(self.progress),
        onRefresh: (self) => setProgress(self.progress),
      });

      const cta = document.getElementById("invitation");
      const target = document.querySelector<HTMLElement>("[data-signal-target]");
      let convergence: gsap.core.Timeline | null = null;

      const buildConvergence = () => {
        if (!target) return null;

        const axisRect = axis.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const markImage = marker.querySelector("img");
        const naturalMarkHeight = markImage?.offsetHeight ?? 24;
        const targetScale = Math.max(1, targetRect.height / naturalMarkHeight);

        // The invitation is still rising into place when the beacon arrives.
        // Remove the ancestor reveal translation so it lands on the emblem's
        // final, settled position rather than 18px below it.
        const revealParent = target.closest<HTMLElement>("[data-reveal]");
        let revealX = 0;
        let revealY = 0;
        if (revealParent) {
          const transform = window.getComputedStyle(revealParent).transform;
          if (transform && transform !== "none") {
            const matrix = new DOMMatrixReadOnly(transform);
            revealX = matrix.m41;
            revealY = matrix.m42;
          }
        }

        const targetCenterX = targetRect.left + targetRect.width / 2 - revealX;
        const targetCenterY = targetRect.top + targetRect.height / 2 - revealY;
        const targetX = targetCenterX - (axisRect.left + axisRect.width / 2);
        const targetY = targetCenterY - axisRect.top;

        const timeline = gsap.timeline({ paused: true });
        timeline
          .to(marker, { y: targetY, duration: 0.45, ease: "power2.inOut" }, 0)
          .to(marker, { x: targetX, duration: 0.5, ease: "power2.inOut" }, 0.3)
          .to(
            marker,
            {
              scale: targetScale,
              rotation: 0,
              duration: 0.65,
              ease: "power2.inOut",
            },
            0.45,
          )
          .to(fadeElements, { opacity: 0, duration: 0.35, ease: "power1.out" }, 0.55)
          .to(marker, { opacity: 0, duration: 0.25, ease: "power1.out" }, 1.05);

        timeline.eventCallback("onReverseComplete", () => {
          state.converging = false;
          if (state.active >= 0) activate(state.active);
          gsap.to(root, {
            opacity: 1,
            duration: 0.3,
            ease: "power1.out",
            overwrite: "auto",
          });
        });

        return timeline;
      };

      const convergenceTrigger = cta
        ? ScrollTrigger.create({
            trigger: cta,
            start: "top 55%",
            end: "bottom 20%",
            onEnter: () => {
              if (state.converging) return;
              state.converging = true;
              gsap.to(root, {
                opacity: 1,
                duration: 0.3,
                ease: "power1.out",
                overwrite: "auto",
              });
              convergence?.kill();
              convergence = buildConvergence();
              convergence?.play(0);
            },
            onLeaveBack: () => {
              if (!state.converging) return;
              convergence?.reverse();
            },
          })
        : null;

      const onResize = () => {
        if (state.active < 0 || state.converging || state.heroVisible) return;
        const position = positions()[state.active];
        if (position) gsap.set(marker, { x: position.x, y: position.y });
      };
      window.addEventListener("resize", onResize, { passive: true });

      return () => {
        sectionObserver.disconnect();
        heroObserver?.disconnect();
        progressTrigger.kill();
        convergenceTrigger?.kill();
        convergence?.kill();
        window.removeEventListener("resize", onResize);
      };
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="living-signal" aria-hidden="true">
      <div ref={axisRef} data-signal-axis className="living-signal__axis">
        <span className="living-signal__line" data-signal-fade />
        <span ref={progressRef} className="living-signal__progress" data-signal-fade />
        <span className="living-signal__label" data-signal-fade>
          SIGNAL
        </span>
        {SIGNAL_FRACTIONS.map((fraction) => (
          <span
            key={fraction}
            className="living-signal__tick"
            data-signal-tick
            data-signal-fade
            style={{ top: `${fraction * 100}%` }}
          />
        ))}
      </div>

      <div ref={markerRef} data-signal-marker className="living-signal__marker">
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className="living-signal__orbit"
          aria-hidden="true"
        >
          <circle cx="32" cy="32" r="31" stroke="currentColor" strokeOpacity="0.2" />
          <circle
            cx="32"
            cy="32"
            r="26"
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeDasharray="1 5"
          />
          <g className="living-signal__orbit-spin">
            <ellipse
              cx="32"
              cy="32"
              rx="30"
              ry="11"
              transform="rotate(-28 32 32)"
              stroke="var(--color-violet)"
              strokeOpacity="0.55"
            />
            <circle cx="60" cy="21" r="1.5" fill="var(--color-violet)" />
          </g>
        </svg>
        <BrandMark className="living-signal__mark" sizes="64px" />
        <span className="living-signal__pulse" />
      </div>
    </div>
  );
}
