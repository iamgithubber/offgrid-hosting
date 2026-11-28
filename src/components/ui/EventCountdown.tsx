"use client";

import { useEffect, useState } from "react";

type Remaining = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
};

function getRemaining(target: number): Remaining {
  const diff = target - Date.now();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  }

  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1_000) % 60),
    done: false,
  };
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function EventCountdown({ startsAt }: { startsAt: string }) {
  const target = new Date(startsAt).getTime();
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    if (!Number.isFinite(target)) return;

    const tick = () => setRemaining(getRemaining(target));
    tick();
    const timer = window.setInterval(tick, 1_000);

    return () => window.clearInterval(timer);
  }, [target]);

  if (!Number.isFinite(target)) return null;

  if (remaining?.done) {
    return (
      <div data-reveal className="mt-8 border border-line bg-void/40 p-5" aria-live="off">
        <p className="label text-ash">T-MINUS / ENTRY</p>
        <p className="mt-3 font-display text-xl font-bold text-bone">
          TRANSMISSION COMPLETE
        </p>
      </div>
    );
  }

  const units = [
    { label: "Days", value: remaining ? pad(remaining.days) : "--" },
    { label: "Hours", value: remaining ? pad(remaining.hours) : "--" },
    { label: "Minutes", value: remaining ? pad(remaining.minutes) : "--" },
    { label: "Seconds", value: remaining ? pad(remaining.seconds) : "--" },
  ];

  return (
    <div
      data-reveal
      role="timer"
      aria-live="off"
      aria-label="Countdown to the next Offgrid transmission"
      className="mt-8 border border-line bg-void/40 p-5"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="label text-ash">T-MINUS / ENTRY</p>
        <span className="label flex items-center gap-2 text-ash">
          <span className="h-1 w-1 rounded-full bg-violet" aria-hidden="true" />
          CONFIRMED SIGNAL
        </span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
        {units.map((unit) => (
          <div key={unit.label} className="border-t border-line pt-3">
            <span className="display-tight block text-2xl text-bone tabular-nums sm:text-3xl">
              {unit.value}
            </span>
            <span className="label mt-1 block text-ash">{unit.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
