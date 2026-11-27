"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * The OFFGRID signature interaction.
 *
 * There is exactly one logo mark in the DOM. It begins in the navbar, travels
 * to the hero crest slot, scales up, then contracts back into the navbar as
 * the hero is scrolled through. A pinned hero gives the choreography room
 * without ever locking or hijacking scroll.
 */
export function LogoJourney() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hero = document.querySelector<HTMLElement>("[data-hero-inner]");
    const stage = document.querySelector<HTMLElement>("[data-logo-stage]");
    const mark = document.querySelector<HTMLElement>("#logo-mark");
    const wordmark = document.querySelector<HTMLElement>("#logo-wordmark");
    const target = document.querySelector<HTMLElement>("[data-crest-target]");
    const orbits = document.querySelector<HTMLElement>("[data-hero-orbits]");
    const glow = document.querySelector<HTMLElement>("[data-hero-glow]");

    if (!hero || !stage || !mark || !wordmark || !target) return;

    const mm = gsap.matchMedia();
    let disposed = false;

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        const isMobile = () => window.innerWidth < 768;

        /**
         * Everything here is measured from untransformed layout boxes:
         * the stage is never animated, the mark's offset sizes ignore its
         * transform, and the target's offset is relative to the pinned hero.
         */
        const metrics = () => {
          const stageRect = stage.getBoundingClientRect();
          const naturalWidth = mark.offsetWidth;
          const naturalHeight = mark.offsetHeight;

          const markCenterX = stageRect.left + mark.offsetLeft + naturalWidth / 2;
          const markCenterY = stageRect.top + mark.offsetTop + naturalHeight / 2;

          const heroRect = hero.getBoundingClientRect();
          const targetRect = target.getBoundingClientRect();
          const targetCenterX = targetRect.left + targetRect.width / 2;
          const targetCenterY = targetRect.top - heroRect.top + targetRect.height / 2;

          return {
            x: targetCenterX - markCenterX,
            y: targetCenterY - markCenterY,
            scale: targetRect.width / naturalWidth,
          };
        };

        const travel = () => window.innerHeight * (isMobile() ? 0.62 : 0.9);

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: () => `+=${travel()}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .to(
            mark,
            {
              x: () => metrics().x,
              y: () => metrics().y,
              scale: () => metrics().scale,
              duration: 0.3,
              ease: "power2.inOut",
            },
            0,
          )
          .to(wordmark, { opacity: 0, duration: 0.08 }, 0.015)
          .fromTo(orbits, { opacity: 0.5 }, { opacity: 1, duration: 0.22 }, 0.1)
          .fromTo(glow, { opacity: 0.35 }, { opacity: 1, duration: 0.22 }, 0.1)
          .to("[data-orbit-outer]", { rotation: 26, duration: 0.64 }, 0.24)
          .to("[data-orbit-inner]", { rotation: -18, duration: 0.64 }, 0.24)
          .to(
            mark,
            {
              x: 0,
              y: 0,
              scale: 1,
              duration: 0.27,
              ease: "power2.inOut",
            },
            0.7,
          )
          .to(orbits, { opacity: 0, duration: 0.18 }, 0.76)
          .to(glow, { opacity: 0.3, duration: 0.2 }, 0.76)
          .to(wordmark, { opacity: 1, duration: 0.07 }, 0.93);
      }, hero);

      return () => context.revert();
    });

    const refresh = () => {
      if (!disposed) ScrollTrigger.refresh();
    };

    document.fonts?.ready.then(refresh).catch(() => undefined);

    return () => {
      disposed = true;
      mm.revert();
    };
  }, []);

  return null;
}
