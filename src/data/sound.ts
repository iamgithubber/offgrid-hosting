export type SoundGenre = {
  index: string;
  name: string;
  description: string;
};

/** Brand sound pillars — categories, not a line-up or a playlist. */
export const soundGenres: SoundGenre[] = [
  {
    index: "01",
    name: "TECHNO",
    description: "Pressure, repetition, surrender.",
  },
  {
    index: "02",
    name: "PSY",
    description: "Long horizons and altered time.",
  },
  {
    index: "03",
    name: "HOUSE",
    description: "Motion with a pulse.",
  },
  {
    index: "04",
    name: "EXPERIMENTAL",
    description: "No rules. Only signal.",
  },
  {
    index: "05",
    name: "UNDERGROUND",
    description: "Below the noise, where it starts.",
  },
];
