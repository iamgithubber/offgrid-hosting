export function TransmissionIndicator({ live }: { live: boolean }) {
  return (
    <span className="label inline-flex items-center gap-2.5 text-ash">
      <span className="transmission-indicator" data-live={live} aria-hidden="true">
        <span className="transmission-indicator__ring" />
        <span className="transmission-indicator__core" />
      </span>
      <span>{live ? "SIGNAL LIVE" : "AWAITING SIGNAL"}</span>
    </span>
  );
}
