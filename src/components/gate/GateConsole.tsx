"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "https://ticketing-system-7vo2.onrender.com"
).replace(/\/$/, "");
const KEY_STORAGE = "offgrid_gate_key";

type Outcome =
  "CHECKED_IN" | "ALREADY_USED" | "REVOKED" | "WRONG_EVENT" | "NOT_PAID" | "INVALID";
type CredentialType = "qr" | "ticket_number" | "unknown";

interface GateTicket {
  ticketNumber: string;
  status: string;
  ticketTypeName: string;
  attendeeName: string;
  checkedInAt: string | null;
  checkedInBy: string | null;
}
interface CheckInResult {
  outcome: Outcome;
  credentialType: CredentialType;
  ticket: GateTicket | null;
}
interface HistoryItem {
  ticketNumber: string;
  attendeeName: string;
  ticketTypeName: string;
  checkedInAt: string;
  checkedInBy: string | null;
}
interface ResultView {
  data: CheckInResult;
  raw: string;
}

const OUTCOMES: Record<
  Outcome,
  {
    kind: "ok" | "warn" | "danger";
    title: string;
    icon: string;
    vibe: number[];
    freq: number;
  }
> = {
  CHECKED_IN: {
    kind: "ok",
    title: "ADMIT — CHECKED IN",
    icon: "✓",
    vibe: [60],
    freq: 880,
  },
  ALREADY_USED: {
    kind: "warn",
    title: "ALREADY USED — DO NOT ADMIT",
    icon: "!",
    vibe: [40, 60, 40],
    freq: 440,
  },
  REVOKED: {
    kind: "danger",
    title: "REVOKED — DO NOT ADMIT",
    icon: "✕",
    vibe: [200],
    freq: 220,
  },
  WRONG_EVENT: {
    kind: "danger",
    title: "WRONG EVENT — DO NOT ADMIT",
    icon: "✕",
    vibe: [200],
    freq: 220,
  },
  NOT_PAID: {
    kind: "danger",
    title: "NOT PAID — DO NOT ADMIT",
    icon: "✕",
    vibe: [200],
    freq: 220,
  },
  INVALID: { kind: "danger", title: "INVALID TICKET", icon: "✕", vibe: [200], freq: 220 },
};

const KIND_STYLES: Record<"ok" | "warn" | "danger", string> = {
  ok: "border-ok-line bg-ok/10 text-ok",
  warn: "border-warn-line bg-warn/10 text-warn",
  danger: "border-danger-line bg-danger/10 text-danger",
};

function formatTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    const formatted = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date(iso));
    return `${formatted} IST`;
  } catch {
    return iso;
  }
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function api<T>(
  key: string,
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<T> {
  const headers: Record<string, string> = { "x-gate-key": key };
  if (init?.body !== undefined) headers["Content-Type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: init?.method ?? "GET",
      headers,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError("Network error — check connection and retry.", 0);
  }
  const body = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: T;
    error?: { message?: string };
  } | null;
  if (!res.ok || !body || body.success !== true) {
    throw new ApiError(
      body?.error?.message ?? `Request failed (${res.status})`,
      res.status,
    );
  }
  return body.data as T;
}

export function GateConsole() {
  const [key, setKey] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [keyDraft, setKeyDraft] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [credential, setCredential] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ResultView | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const credInputRef = useRef<HTMLInputElement | null>(null);
  const keyInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const feedback = useCallback((outcome: Outcome) => {
    const info = OUTCOMES[outcome];
    try {
      if (navigator.vibrate) navigator.vibrate(info.vibe);
    } catch {
      /* vibration unsupported */
    }
    try {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return;
      if (!audioRef.current) audioRef.current = new Ctor();
      const ctx = audioRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = info.freq;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      osc.start(now);
      osc.stop(now + 0.14);
    } catch {
      /* audio unsupported */
    }
  }, []);

  const lock = useCallback(
    (message?: string) => {
      setKey("");
      setUnlocked(false);
      setKeyDraft("");
      setResult(null);
      setHistory([]);
      try {
        sessionStorage.removeItem(KEY_STORAGE);
      } catch {
        /* storage blocked */
      }
      if (message) showToast(message);
      requestAnimationFrame(() => keyInputRef.current?.focus());
    },
    [showToast],
  );

  const loadHistory = useCallback(
    async (activeKey: string) => {
      try {
        const data = await api<{ items: HistoryItem[] }>(
          activeKey,
          "/api/v1/gate/checkins?limit=20",
        );
        setHistory(data.items ?? []);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          lock("Access key rejected. Unlock again.");
          return;
        }
        showToast(
          error instanceof Error ? error.message : "Could not load recent check-ins.",
        );
      }
    },
    [lock, showToast],
  );

  const unlock = useCallback(async (candidate: string) => {
    const data = await api<{ items: HistoryItem[] }>(
      candidate,
      "/api/v1/gate/checkins?limit=20",
    );
    setKey(candidate);
    setUnlocked(true);
    setResult(null);
    setHistory(data.items ?? []);
    try {
      sessionStorage.setItem(KEY_STORAGE, candidate);
    } catch {
      /* storage blocked */
    }
    requestAnimationFrame(() => credInputRef.current?.focus());
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      let stored: string | null = null;
      try {
        stored = sessionStorage.getItem(KEY_STORAGE);
      } catch {
        /* storage blocked */
      }
      if (stored) {
        unlock(stored).catch(() => {
          lock();
        });
      } else {
        keyInputRef.current?.focus();
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [lock, unlock]);

  const handleUnlock = async (event: FormEvent) => {
    event.preventDefault();
    const candidate = keyDraft.trim();
    if (candidate.length < 8) {
      showToast("Enter the gate access key.");
      return;
    }
    setUnlocking(true);
    try {
      await unlock(candidate);
    } catch (error) {
      showToast(
        error instanceof ApiError && error.status === 401
          ? "Access key rejected."
          : error instanceof Error
            ? error.message
            : "Unlock failed.",
      );
    } finally {
      setUnlocking(false);
    }
  };

  const handleScan = async (event: FormEvent) => {
    event.preventDefault();
    const raw = credential.trim();
    if (!raw) {
      credInputRef.current?.focus();
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const data = await api<CheckInResult>(key, "/api/v1/gate/checkin", {
        method: "POST",
        body: { credential: raw },
      });
      setResult({ data, raw });
      feedback(data.outcome);
      void loadHistory(key);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        lock("Access key rejected. Unlock again.");
        return;
      }
      showToast(error instanceof Error ? error.message : "Check-in failed. Retry.");
    } finally {
      setBusy(false);
      setCredential("");
      requestAnimationFrame(() => credInputRef.current?.focus());
    }
  };

  const info = result ? OUTCOMES[result.data.outcome] : null;
  const ticket = result?.data.ticket ?? null;
  const source =
    result?.data.credentialType === "qr"
      ? "QR token"
      : result?.data.credentialType === "ticket_number"
        ? "Ticket number"
        : "Unrecognised input";
  const timeLabel =
    result?.data.outcome === "ALREADY_USED"
      ? "Original check-in"
      : result?.data.outcome === "CHECKED_IN"
        ? "Checked in"
        : "Last check-in";

  return (
    <div className="relative min-h-svh overflow-hidden bg-void">
      <div
        className="hero-glow pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-xl px-5 pt-8 pb-16 sm:px-6 sm:pt-10">
        <header className="flex items-start justify-between gap-4 pb-8">
          <div>
            <p className="label text-ash">OFFGRID NATION</p>
            <h1 className="display mt-1 text-[clamp(1.75rem,4.5vw,2.5rem)] text-bone">
              Gate check-in
            </h1>
          </div>
          <span
            className={cn(
              "label rounded-full border px-3 py-1.5 whitespace-nowrap transition-colors duration-300",
              unlocked ? "border-ok-line bg-ok/10 text-ok" : "border-line text-ash",
            )}
          >
            {unlocked ? "Unlocked" : "Locked"}
          </span>
        </header>

        {!unlocked ? (
          <section
            aria-labelledby="auth-title"
            className="rounded-2xl border border-line bg-ink p-6 sm:p-8"
          >
            <h2 id="auth-title" className="display text-xl text-bone">
              Staff access
            </h2>
            <p className="mt-2 text-ash">
              Enter the gate access key to unlock this device. It is kept only for this
              browser session.
            </p>
            <form onSubmit={handleUnlock} noValidate className="mt-6">
              <label htmlFor="gate-key" className="label block text-ash">
                Gate access key
              </label>
              <input
                ref={keyInputRef}
                id="gate-key"
                type="password"
                value={keyDraft}
                onChange={(event) => setKeyDraft(event.target.value)}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="Gate access key"
                className="mt-3 h-14 w-full rounded-xl border-2 border-line bg-void px-4 font-mono text-base text-bone transition-colors duration-300 placeholder:text-ash/60 focus:border-violet focus:outline-none"
              />
              <button
                type="submit"
                disabled={unlocking}
                className="label mt-4 min-h-14 w-full cursor-pointer rounded-xl bg-violet px-6 text-bone uppercase transition-colors duration-300 hover:bg-violet-deep disabled:cursor-progress disabled:opacity-50"
              >
                {unlocking ? "Unlocking…" : "Unlock console"}
              </button>
            </form>
          </section>
        ) : (
          <>
            <form
              onSubmit={handleScan}
              noValidate
              className="rounded-2xl border border-line bg-ink p-6 sm:p-8"
            >
              <label htmlFor="credential" className="label block text-ash">
                Scan QR or type ticket number
              </label>
              <input
                ref={credInputRef}
                id="credential"
                type="text"
                value={credential}
                onChange={(event) => setCredential(event.target.value)}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="go"
                placeholder="offgrid_…  or  OFF-2027-XXXXXXXX"
                className="mt-3 h-14 w-full rounded-xl border-2 border-line bg-void px-4 font-mono text-lg text-bone transition-colors duration-300 placeholder:text-base placeholder:text-ash/60 focus:border-violet focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="label mt-4 min-h-14 w-full cursor-pointer rounded-xl bg-violet px-6 text-bone uppercase transition-colors duration-300 hover:bg-violet-deep disabled:cursor-progress disabled:opacity-50"
              >
                {busy ? "Checking…" : "Check in"}
              </button>
              <p className="mt-3 text-sm text-ash">
                QR scanners submit automatically on Enter. Manual fallback: type the
                printed ticket number, then check in.
              </p>
            </form>

            {result && info && (
              <section
                aria-live="polite"
                role="status"
                className={cn(
                  "mt-4 rounded-2xl border-2 p-6 transition-colors duration-300 sm:p-8",
                  KIND_STYLES[info.kind],
                )}
              >
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-current text-2xl font-bold"
                  >
                    {info.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-xl leading-tight font-bold tracking-wide uppercase sm:text-2xl">
                      {info.title}
                    </p>
                    <p className="label mt-1 tracking-[0.1em] break-all text-ash normal-case">
                      {source} · {ticket ? ticket.ticketNumber : result.raw.slice(0, 24)}
                    </p>
                  </div>
                </div>
                {ticket && (
                  <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-line-strong pt-5 text-bone sm:grid-cols-2">
                    <div>
                      <dt className="label text-ash">Attendee</dt>
                      <dd className="mt-1 text-base break-words">
                        {ticket.attendeeName}
                      </dd>
                    </div>
                    <div>
                      <dt className="label text-ash">Ticket</dt>
                      <dd className="mt-1 font-mono text-base break-all">
                        {ticket.ticketNumber}
                      </dd>
                    </div>
                    <div>
                      <dt className="label text-ash">Type</dt>
                      <dd className="mt-1 text-base">{ticket.ticketTypeName}</dd>
                    </div>
                    <div>
                      <dt className="label text-ash">{timeLabel}</dt>
                      <dd className="mt-1 font-mono text-base">
                        {formatTime(ticket.checkedInAt)}
                      </dd>
                    </div>
                  </dl>
                )}
              </section>
            )}

            <section
              aria-labelledby="history-title"
              className="mt-4 rounded-2xl border border-line bg-ink p-6 sm:p-8"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 id="history-title" className="display text-lg text-bone">
                  Recent check-ins
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void loadHistory(key)}
                    className="label min-h-11 cursor-pointer rounded-lg border border-line px-3 text-ash uppercase transition-colors duration-300 hover:border-violet hover:text-violet-light"
                  >
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={() => lock()}
                    className="label min-h-11 cursor-pointer rounded-lg border border-line px-3 text-ash uppercase transition-colors duration-300 hover:border-violet hover:text-violet-light"
                  >
                    Lock
                  </button>
                </div>
              </div>
              {history.length === 0 ? (
                <p className="mt-4 text-ash">No check-ins yet for this event.</p>
              ) : (
                <ul className="mt-2" aria-live="polite">
                  {history.map((item) => (
                    <li
                      key={`${item.ticketNumber}-${item.checkedInAt}`}
                      className="flex flex-col gap-0.5 border-b border-line py-3 last:border-b-0"
                    >
                      <span className="font-mono text-xs tracking-wider text-violet-light">
                        {formatTime(item.checkedInAt)}
                      </span>
                      <span className="text-base font-semibold text-bone">
                        {item.attendeeName}
                      </span>
                      <span className="font-mono text-xs break-all text-ash">
                        {item.ticketNumber} · {item.ticketTypeName}
                        {item.checkedInBy ? ` · ${item.checkedInBy}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>

      {toast && (
        <div
          role="alert"
          className="fixed bottom-5 left-1/2 z-20 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-danger-line bg-ink px-5 py-3 text-sm text-bone shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
