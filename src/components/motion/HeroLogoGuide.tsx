"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BrandFullLogo } from "@/components/brand/Logo";

gsap.registerPlugin(ScrollTrigger);

type GuideMetrics = {
  x: number;
  y: number;
  scale: number;
};

/**
 * The hero lockup doesn't just disappear. When the visitor starts scrolling,
 * this fixed guide takes over the exact pixel position of the centred logo,
 * travels toward the signal gutter while the real hero logo fades, then hands
 * the mark to the LivingSignal for the section-to-section journey.
 */
export function HeroLogoGuide() {
  const rootRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hero = document.querySelector<HTMLElement>("[data-hero]");
    const heroLogo = document.querySelector<HTMLElement>("[data-hero-logo]");
    const heroImage = heroLogo?.querySelector<HTMLImageElement>(".hero-logo__image");
    const heroFloat = heroLogo?.querySelector<HTMLElement>(".hero-logo__float");
    const events = document.getElementById("events");
    const axis = document.querySelector<HTMLElement>("[data-signal-axis]");
    const guide = guideRef.current;

    if (!hero || !heroLogo || !heroImage || !events || !axis || !guide) {
      return;
    }

    const ctx = gsap.context(() => {
      let metrics: GuideMetrics = { x: 0, y: 0, scale: 1 };

      const measure = () => {
        const scroll = window.scrollY;
        const imageRect = heroImage.getBoundingClientRect();
        const docTop = imageRect.top + scroll;
        const docLeft = imageRect.left + window.scrollX;
        const startScroll = 160;
        const startTop = docTop - startScroll;
        const width = imageRect.width;
        const height = imageRect.height;
        const axisRect = axis.getBoundingClientRect();
        const targetX = axisRect.left + axisRect.width / 2;
        const targetY = axisRect.top + axisRect.height * 0.02;
        const startCenterX = docLeft + width / 2;
        const startCenterY = startTop + height / 2;

        gsap.set(guide, {
          left: docLeft,
          top: startTop,
          width,
          height,
        });

        metrics = {
          x: targetX - startCenterX,
          y: targetY - startCenterY,
          scale: 52 / Math.max(1, width),
        };
      };

      measure();

      const showGuide = () => {
        gsap.set(guide, { opacity: 1 });
        gsap.to(heroLogo, {
          opacity: 0,
          duration: 0.2,
          overwrite: "auto",
        });
        if (heroFloat) heroFloat.style.animationPlayState = "paused";
      };

      const hideGuide = (restoreHero: boolean) => {
        gsap.set(guide, { opacity: 0 });
        if (restoreHero) {
          gsap.to(heroLogo, {
            opacity: 1,
            duration: 0.2,
            overwrite: "auto",
          });
          if (heroFloat) heroFloat.style.animationPlayState = "";
        }
      };

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top+=160 top",
          endTrigger: events,
          end: "top 42%",
          scrub: 0.65,
          invalidateOnRefresh: true,
          onRefresh: measure,
          onEnter: showGuide,
          onEnterBack: showGuide,
          onLeave: () => gsap.set(guide, { opacity: 0 }),
          onLeaveBack: () => hideGuide(true),
        },
      });

      timeline
        .to(
          guide,
          {
            x: () => metrics.x,
            y: () => metrics.y,
            scale: () => metrics.scale,
            duration: 0.82,
            ease: "power2.inOut",
          },
          0,
        )
        .to(guide, { opacity: 0, duration: 0.18 }, 0.82);
    }, rootRef);

    return () => {
      if (heroFloat) heroFloat.style.animationPlayState = "";
      ctx.revert();
    };
  }, []);

  return (
    <div className="hero-guide" ref={rootRef} aria-hidden="true">
      <div className="hero-guide__logo" ref={guideRef}>
        <BrandFullLogo className="hero-guide__image" />
      </div>
    </div>
  );
}
