/**
 * Cinematic opening film.
 *
 * The source supplied by the client is an 8-second, 1280 × 720 H.264 MP4 with
 * a stereo AAC track. `assets/video/offgrid-intro-source.mp4` is kept out of
 * /public as the source. The delivered file at /public/intro/offgrid-intro.mp4
 * is an audio-free, network-optimised H.264 MP4.
 *
 * `finalLogo` is the bright lockup's bounding box in the final 1280 × 720
 * frame, measured from the actual film. If the film is replaced, re-measure
 * this box so the real logo crossfades onto the exact same footprint.
 */
export const introFilm = {
  src: "/intro/offgrid-intro.mp4",
  width: 1280,
  height: 720,
  durationSeconds: 7.93,
  finalLogo: {
    left: 277,
    top: 70,
    width: 727,
    height: 569,
  },
  poster: "/intro/offgrid-intro-poster.jpg",
  sessionKey: "offgrid-intro-seen-v2",
} as const;

/**
 * The original transparent full lockup used for both the handoff and the
 * permanent hero logo. The asset has a 1px-safe transparent margin; `visible`
 * is its alpha bounding box, used to match the film's rendered lockup width
 * without the invisible padding.
 */
export const introLogoAsset = {
  src: "/brand/offgrid-logo.png",
  width: 1109,
  height: 950,
  visible: {
    left: 18,
    top: 18,
    width: 1073,
    height: 914,
  },
} as const;

export type IntroFilm = typeof introFilm;
export type IntroLogoAsset = typeof introLogoAsset;
