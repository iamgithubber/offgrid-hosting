"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { introFilm, introLogoAsset } from "@/data/intro";

type IntroPhase = "intro" | "handoff" | "hero";
type FinishReason = "ended" | "skip" | "fallback";

const PAGE_SELECTOR = "header, main, footer, .skip-link";

const PREFLIGHT = `(function(){try{
var params=new URLSearchParams(window.location.search);
var mode=params.get("intro");
var force=mode==="1"||mode==="replay";
var skip=mode==="0"||mode==="off";
var isHome=window.location.pathname==="/";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var seen=sessionStorage.getItem("${introFilm.sessionKey}")==="1";
if(!isHome||(!force&&(reduced||skip||seen))){document.documentElement.setAttribute("data-intro-skip","true");return;}
document.documentElement.classList.add("intro-locked");
var nodes=document.querySelectorAll("${PAGE_SELECTOR}");
for(var i=0;i<nodes.length;i++)nodes[i].setAttribute("inert","");
}catch(e){}})();`;

function setPageInert(value: boolean) {
  document.querySelectorAll<HTMLElement>(PAGE_SELECTOR).forEach((element) => {
    if (value) element.setAttribute("inert", "");
    else element.removeAttribute("inert");
  });
}

function releasePage() {
  document.documentElement.classList.remove("intro-locked");
  setPageInert(false);
}

/**
 * Bounding box of the film's final lockup in viewport coordinates, accounting
 * for the same object-fit rules used by CSS (cover in landscape, contain in
 * portrait). This is what lets the actual lockup line up before the video
 * fades.
 */
function getFilmLogoRect(video: HTMLVideoElement) {
  const rect = video.getBoundingClientRect();
  const cover = window.matchMedia("(min-aspect-ratio: 1/1)").matches;
  const scale = cover
    ? Math.max(rect.width / introFilm.width, rect.height / introFilm.height)
    : Math.min(rect.width / introFilm.width, rect.height / introFilm.height);

  const contentWidth = introFilm.width * scale;
  const contentHeight = introFilm.height * scale;
  const offsetX = rect.left + (rect.width - contentWidth) / 2;
  const offsetY = rect.top + (rect.height - contentHeight) / 2;
  const logo = introFilm.finalLogo;

  return {
    left: offsetX + logo.left * scale,
    top: offsetY + logo.top * scale,
    width: logo.width * scale,
    height: logo.height * scale,
  };
}

export function CinematicIntro() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const finishRef = useRef<((reason: FinishReason) => void) | null>(null);

  const [phase, setPhase] = useState<IntroPhase>("intro");
  const [showVideo, setShowVideo] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  const playFilm = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      finishRef.current?.("fallback");
      return;
    }

    const attempt = video.play();
    if (attempt) {
      attempt.then(() => setNeedsTap(false)).catch(() => finishRef.current?.("fallback"));
    }
  }, []);

  const skipIntro = useCallback(() => {
    const video = videoRef.current;

    if (!video || !Number.isFinite(video.duration) || video.readyState < 1) {
      finishRef.current?.("fallback");
      return;
    }

    try {
      video.pause();
      video.currentTime = Math.max(0, video.duration - 0.05);
    } catch {
      finishRef.current?.("fallback");
      return;
    }

    window.setTimeout(() => finishRef.current?.("skip"), 160);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const mode = new URLSearchParams(window.location.search).get("intro");
    const forced = mode === "1" || mode === "replay";
    const skipped =
      window.location.pathname !== "/" ||
      root.getAttribute("data-intro-skip") === "true" ||
      (!forced && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (skipped) {
      releasePage();
      return;
    }

    root.classList.add("intro-locked");
    setPageInert(true);

    const startTimer = window.setTimeout(() => setShowVideo(true), 0);
    const focusTimer = window.setTimeout(() => {
      overlayRef.current?.focus({ preventScroll: true });
    }, 60);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(focusTimer);
      releasePage();
    };
  }, []);

  useEffect(() => {
    if (!showVideo) return;

    const video = videoRef.current;
    const overlay = overlayRef.current;
    if (!video || !overlay) return;

    const watermark = overlay.querySelector<HTMLElement>(".cinematic-intro__watermark");

    const positionWatermarkMask = () => {
      if (!watermark) return;

      const rect = video.getBoundingClientRect();
      const cover = window.matchMedia("(min-aspect-ratio: 1/1)").matches;
      const scale = cover
        ? Math.max(rect.width / introFilm.width, rect.height / introFilm.height)
        : Math.min(rect.width / introFilm.width, rect.height / introFilm.height);
      const contentWidth = introFilm.width * scale;
      const contentHeight = introFilm.height * scale;
      const offsetX = rect.left + (rect.width - contentWidth) / 2;
      const offsetY = rect.top + (rect.height - contentHeight) / 2;

      const maskWidth = Math.max(84, Math.min(contentWidth * 0.2, 220));
      const maskHeight = Math.max(58, Math.min(contentHeight * 0.16, 150));

      watermark.style.left = `${Math.max(0, offsetX + contentWidth - maskWidth)}px`;
      watermark.style.top = `${Math.max(0, offsetY + contentHeight - maskHeight)}px`;
      watermark.style.width = `${maskWidth}px`;
      watermark.style.height = `${maskHeight}px`;
    };

    positionWatermarkMask();
    window.addEventListener("resize", positionWatermarkMask, { passive: true });

    let started = false;
    let finished = false;
    let fallbackTimer = 0;
    let safetyTimer = 0;
    const timelines: gsap.core.Timeline[] = [];

    const clearTimers = () => {
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(safetyTimer);
    };

    const onPlaying = () => {
      started = true;
      window.clearTimeout(fallbackTimer);
      setNeedsTap(false);
    };

    const onLoadedMetadata = () => {
      if (!Number.isFinite(video.duration)) return;
      window.clearTimeout(safetyTimer);
      safetyTimer = window.setTimeout(
        () => {
          if (!finished) finish("fallback");
        },
        video.duration * 1000 + 3500,
      );
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      skipIntro();
    };

    const finish = (reason: FinishReason) => {
      if (finished) return;
      finished = true;

      if (reason !== "fallback") {
        try {
          sessionStorage.setItem(introFilm.sessionKey, "1");
        } catch {
          // The film played; only the session memory is unavailable.
        }
      }

      clearTimers();
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      document.removeEventListener("keydown", onKeyDown);

      try {
        video.pause();
      } catch {
        // The video may already be released by the browser.
      }

      setPhase("handoff");

      const header = document.querySelector<HTMLElement>("header");
      const heroLogo = document.querySelector<HTMLElement>("[data-hero-logo]");
      const heroTitle = document.querySelector<HTMLElement>("#hero-title");
      const introElements = Array.from(
        document.querySelectorAll<HTMLElement>("[data-hero-intro]"),
      );
      const atmosphere = document.querySelector<HTMLElement>("[data-hero-atmosphere]");

      if (header) gsap.set(header, { opacity: 0, y: -10 });
      if (atmosphere) gsap.set(atmosphere, { opacity: 0 });
      if (introElements.length) gsap.set(introElements, { opacity: 0, y: 24 });

      if (heroLogo) {
        if (reason !== "fallback") {
          const filmRect = getFilmLogoRect(video);
          const heroRect = heroLogo.getBoundingClientRect();
          const visibleRatio = introLogoAsset.visible.width / introLogoAsset.width;
          const matchScale = filmRect.width / Math.max(1, heroRect.width * visibleRatio);

          gsap.set(heroLogo, {
            x: filmRect.left + filmRect.width / 2 - (heroRect.left + heroRect.width / 2),
            y: filmRect.top + filmRect.height / 2 - (heroRect.top + heroRect.height / 2),
            scale: matchScale,
            transformOrigin: "center center",
            opacity: 1,
          });
        } else {
          gsap.set(heroLogo, {
            x: 0,
            y: 0,
            scale: 1.14,
            transformOrigin: "center center",
            opacity: 1,
          });
        }
      }

      const handoff = gsap.timeline({
        onComplete: () => {
          setPhase("hero");
          releasePage();

          const reveal = gsap.timeline({
            defaults: { ease: "power3.out" },
            onComplete: () => {
              if (!heroTitle) return;
              heroTitle.tabIndex = -1;
              heroTitle.focus({ preventScroll: true });
            },
          });

          if (heroLogo) {
            reveal.to(
              heroLogo,
              {
                x: 0,
                y: 0,
                scale: 1,
                duration: 1.35,
                ease: "power3.inOut",
              },
              0,
            );
          }
          if (header) {
            reveal.to(
              header,
              { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" },
              0.05,
            );
          }
          if (atmosphere) {
            reveal.to(
              atmosphere,
              { opacity: 1, duration: 1.0, ease: "power2.out" },
              0.12,
            );
          }
          if (introElements.length) {
            reveal.to(
              introElements,
              { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 },
              0.42,
            );
          }

          timelines.push(reveal);
        },
      });

      timelines.push(handoff);
      handoff.to(overlay, {
        opacity: 0,
        duration: 0.7,
        ease: "power2.inOut",
      });
    };

    finishRef.current = finish;

    video.addEventListener("playing", onPlaying);
    video.addEventListener("loadedmetadata", onLoadedMetadata);
    document.addEventListener("keydown", onKeyDown);

    if (video.readyState >= 1) onLoadedMetadata();
    if (!video.paused || video.currentTime > 0) started = true;

    if (!started) {
      fallbackTimer = window.setTimeout(() => {
        if (started) return;
        if (video.error) {
          finish("fallback");
          return;
        }
        setNeedsTap(true);
      }, 4500);
    }

    const playAttempt = video.play();
    if (playAttempt) {
      playAttempt.catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          setNeedsTap(true);
          return;
        }
        finish("fallback");
      });
    }

    return () => {
      clearTimers();
      timelines.forEach((timeline) => timeline.kill());
      window.removeEventListener("resize", positionWatermarkMask);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      document.removeEventListener("keydown", onKeyDown);
      finishRef.current = null;
    };
  }, [showVideo, skipIntro]);

  if (phase === "hero") return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: PREFLIGHT }} />

      <div
        id="cinematic-intro"
        ref={overlayRef}
        data-phase={phase}
        className="cinematic-intro"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cinematic-intro-title"
        tabIndex={-1}
      >
        <h2 id="cinematic-intro-title" className="sr-only">
          OFFGRID NATION opening film
        </h2>

        {showVideo ? (
          <video
            ref={videoRef}
            className="cinematic-intro__video"
            src={introFilm.src}
            muted
            playsInline
            autoPlay
            preload="auto"
            poster={introFilm.poster}
            controls={false}
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
            onEnded={() => finishRef.current?.("ended")}
            onError={() => finishRef.current?.("fallback")}
          />
        ) : null}

        <div className="cinematic-intro__watermark" aria-hidden="true" />
        <div className="cinematic-intro__vignette" aria-hidden="true" />

        {needsTap ? (
          <div className="cinematic-intro__tap">
            <button
              type="button"
              onClick={playFilm}
              className="cinematic-intro__play"
              aria-label="Play the opening film"
            >
              <span className="cinematic-intro__play-icon" aria-hidden="true" />
            </button>
            <span className="label text-ash">Play the opening film</span>
          </div>
        ) : null}

        <div className="cinematic-intro__footer">
          <span className="label cinematic-intro__label">Opening transmission</span>

          <button
            type="button"
            onClick={skipIntro}
            className="cinematic-intro__skip label"
          >
            Skip intro <span aria-hidden="true">↗</span>
          </button>
        </div>

        <p className="sr-only">
          The OFFGRID NATION lockup assembles in the dark. Use Skip intro to enter the
          website immediately.
        </p>

        <noscript>
          <style>{`#cinematic-intro{display:none!important}`}</style>
        </noscript>
      </div>
    </>
  );
}
