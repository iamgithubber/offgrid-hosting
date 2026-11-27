/**
 * Two image slots for the About section's editorial layout. When no real
 * event photography is available, each slot renders as a designed
 * placeholder instead of a stock or AI-generated image standing in for a
 * real night.
 *
 * To publish a real photograph, add `src` (file in /public/images) and a
 * descriptive `alt`, then update the caption. `alt` is required whenever
 * `src` is present.
 */
export type MediaPlateData = {
  plate: string;
  caption: string;
} & ({ src: string; alt: string } | { src?: undefined; alt?: undefined });

export const aboutPlates: MediaPlateData[] = [
  {
    plate: "01",
    caption: "Event photograph / awaiting archive.",
  },
  {
    plate: "02",
    caption: "Event photograph / awaiting archive.",
  },
];
