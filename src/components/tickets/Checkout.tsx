"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "https://ticketing-system-7vo2.onrender.com"
).replace(/\/$/, "");
const EVENT_SLUG = "underground-rave-party";
const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

interface TicketType {
  id: string;
  name: string;
  description: string | null;
  price_paise: number;
  currency: string;
  available_quantity: number;
  status: string;
}

interface CheckoutPayload {
  key_id: string;
  razorpay_order_id: string;
  amount: number;
  currency: string;
  internal_order_reference: string;
  prefill: { name: string; email: string; contact?: string };
  expires_at: string;
}

interface IssuedTicket {
  ticket_number: string;
  status: string;
}

interface VerifyPayload {
  status: "PAID" | "ALREADY_PAID" | "PAYMENT_RECEIVED_PENDING_REVIEW";
  order_reference: string;
  amount?: number;
  currency?: string;
  tickets: IssuedTicket[];
}

interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailure {
  error?: { description?: string; reason?: string };
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: Record<string, string>;
  theme: { color: string };
  handler: (response: RazorpaySuccess) => void;
  modal: { ondismiss: () => void };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", callback: (response: RazorpayFailure) => void) => void;
}

type RazorpayConstructor = new (options: RazorpayOptions) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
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
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<T> {
  const headers: Record<string, string> = {};
  if (init?.body !== undefined) headers["Content-Type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: init?.method ?? "GET",
      headers,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError("Network error — check your connection and retry.", 0);
  }
  const body = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: T;
    error?: { code?: string; message?: string };
  } | null;
  if (!res.ok || !body || body.success !== true) {
    const error = new ApiError(
      body?.error?.message ?? `Request failed (${res.status})`,
      res.status,
    );
    (error as ApiError & { code?: string }).code = body?.error?.code;
    throw error;
  }
  return body.data as T;
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SCRIPT}"]`,
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), {
        once: true,
      });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function formatINR(paise: number): string {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(paise / 100);
  } catch {
    return `₹${Math.round(paise / 100)}`;
  }
}

function makeIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

type Phase = "loading" | "unavailable" | "form" | "success" | "cancelled";

export function Checkout() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<VerifyPayload | null>(null);

  const selected = ticketTypes.find((type) => type.id === selectedId) ?? null;
  const maxQuantity = selected
    ? Math.max(1, Math.min(10, selected.available_quantity))
    : 1;
  const effectiveQuantity = Math.min(quantity, maxQuantity);
  const totalPaise = selected ? selected.price_paise * effectiveQuantity : 0;

  const loadCatalog = useCallback(async () => {
    setPhase("loading");
    setError(null);
    try {
      const types = await api<TicketType[]>(`/api/v1/events/${EVENT_SLUG}/ticket-types`);
      const sellable = types.filter(
        (type) => type.status === "ACTIVE" && type.available_quantity > 0,
      );
      setTicketTypes(sellable);
      if (sellable.length === 0) {
        setPhase("unavailable");
        setError("Tickets are not on sale right now.");
        return;
      }
      setSelectedId((current) =>
        sellable.some((type) => type.id === current) ? current : sellable[0]!.id,
      );
      setPhase("form");
    } catch (err) {
      setPhase("unavailable");
      setError(
        err instanceof Error ? err.message : "Could not load ticket availability.",
      );
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadCatalog();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadCatalog]);

  const verify = useCallback(async (orderId: string, response: RazorpaySuccess) => {
    setVerifying(true);
    setError(null);
    try {
      const verified = await api<VerifyPayload>("/api/v1/payments/verify", {
        method: "POST",
        body: {
          razorpay_order_id: response.razorpay_order_id || orderId,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        },
      });
      setResult(verified);
      setPhase("success");
    } catch (err) {
      setError(
        err instanceof Error
          ? `Payment received but verification failed: ${err.message}`
          : "Payment verification failed.",
      );
      setNotice(
        "If you were charged, your ticket is issued automatically once the payment webhook is verified. Check your email before retrying.",
      );
    } finally {
      setVerifying(false);
      setBusy(false);
    }
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || verifying || !selected) return;
    setError(null);
    setNotice(null);
    if (fullName.trim().length < 2) {
      setError("Enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email — your ticket is sent there.");
      return;
    }
    setBusy(true);
    try {
      const checkout = await api<CheckoutPayload>("/api/v1/orders", {
        method: "POST",
        body: {
          full_name: fullName.trim(),
          email: email.trim(),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
          ticket_type_id: selected.id,
          quantity: effectiveQuantity,
          idempotency_key: makeIdempotencyKey(),
        },
      });
      if (!checkout.key_id) {
        setError("Checkout is not fully configured yet. Try again soon.");
        setBusy(false);
        return;
      }
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Could not load secure checkout. Check your connection and retry.");
        setBusy(false);
        return;
      }
      const instance = new window.Razorpay({
        key: checkout.key_id,
        amount: checkout.amount,
        currency: checkout.currency,
        name: "OFFGRID NATION",
        description: `${selected.name} × ${quantity}`,
        order_id: checkout.razorpay_order_id,
        prefill: checkout.prefill,
        theme: { color: "#8b3dff" },
        handler: (response) => {
          void verify(checkout.razorpay_order_id, response);
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
            setPhase((current) => (current === "success" ? current : "cancelled"));
            setNotice(
              "Payment window closed. Nothing was charged. Your reservation expires automatically.",
            );
          },
        },
      });
      instance.on("payment.failed", (response) => {
        setBusy(false);
        setError(
          response.error?.description ??
            "Payment failed. Nothing was charged — try again.",
        );
      });
      instance.open();
    } catch (err) {
      setBusy(false);
      if (err instanceof ApiError && err.status === 503) {
        setError("Checkout is not switched on yet — payments are being connected.");
        return;
      }
      setError(err instanceof Error ? err.message : "Could not start checkout.");
    }
  };

  const reset = () => {
    setPhase("form");
    setResult(null);
    setNotice(null);
    setError(null);
    void loadCatalog();
  };

  return (
    <div className="ticket-pass">
      <div className="flex items-center justify-between gap-4 border-b border-dashed border-line-strong px-6 py-5">
        <span className="label text-bone">OFFGRID NATION</span>
        <span className="label text-ash">ED. 001</span>
      </div>

      <div className="px-6 py-8" aria-live="polite">
        {phase === "loading" && (
          <div>
            <p className="label text-ash">Checkout</p>
            <p className="display mt-3 text-3xl text-bone">Loading entry…</p>
            <p className="mt-3 text-sm text-ash">Fetching live availability.</p>
          </div>
        )}

        {phase === "unavailable" && (
          <div>
            <p className="label text-ash">Checkout</p>
            <p className="display mt-3 text-3xl text-bone">Entry not open</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ash">
              {error ?? "Tickets are not on sale right now."}
            </p>
            <button
              type="button"
              onClick={() => void loadCatalog()}
              className="label mt-8 flex min-h-12 w-full cursor-pointer items-center justify-center border border-line-strong px-5 text-bone uppercase transition-colors duration-300 hover:border-violet hover:text-violet-light"
            >
              Retry
            </button>
          </div>
        )}

        {phase === "success" && result && (
          <div>
            <p className="label text-violet-light">
              {result.status === "PAID"
                ? "Payment confirmed"
                : result.status === "ALREADY_PAID"
                  ? "Already confirmed"
                  : "Payment received — under review"}
            </p>
            <p className="display mt-3 text-4xl text-bone">
              You&apos;re in<span className="text-violet">.</span>
            </p>
            <p className="mt-3 font-mono text-xs tracking-wider text-ash">
              Order {result.order_reference}
            </p>
            {result.tickets.length > 0 ? (
              <ul className="mt-6 border-t border-line">
                {result.tickets.map((ticket) => (
                  <li
                    key={ticket.ticket_number}
                    className="flex items-center justify-between gap-4 border-b border-line py-3"
                  >
                    <span className="label text-ash">Ticket</span>
                    <span className="font-mono text-sm text-bone">
                      {ticket.ticket_number}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-ash">
                Your tickets are being finalised. Confirmation follows by email.
              </p>
            )}
            <p className="mt-5 text-sm leading-relaxed text-ash">
              Tickets are delivered to <span className="text-bone">{email.trim()}</span>.
              Present the QR email at the door — one scan, one entry.
            </p>
            <button
              type="button"
              onClick={reset}
              className="label mt-8 flex min-h-12 w-full cursor-pointer items-center justify-center border border-line-strong px-5 text-bone uppercase transition-colors duration-300 hover:border-violet hover:text-violet-light"
            >
              Buy another
            </button>
          </div>
        )}

        {(phase === "form" || phase === "cancelled") && selected && (
          <form onSubmit={handleSubmit} noValidate>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="label text-ash">Entry</p>
                <p className="display mt-2 text-4xl text-bone">
                  {formatINR(selected.price_paise)}
                </p>
              </div>
              <p className="label text-right text-ash">{selected.name}</p>
            </div>
            <p className="mt-2 text-xs text-ash">
              {selected.available_quantity} available · Price confirmed by the server at
              checkout.
            </p>

            {ticketTypes.length > 1 && (
              <div className="mt-6">
                <label htmlFor="ticket-type" className="label block text-ash">
                  Ticket type
                </label>
                <select
                  id="ticket-type"
                  value={selectedId}
                  onChange={(event) => setSelectedId(event.target.value)}
                  className="mt-2 h-12 w-full border border-line-strong bg-void px-3 text-sm text-bone focus:border-violet focus:outline-none"
                >
                  {ticketTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name} — {formatINR(type.price_paise)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-6">
              <span className="label block text-ash">Quantity</span>
              <div className="mt-2 flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity(Math.max(1, effectiveQuantity - 1))}
                  disabled={effectiveQuantity <= 1}
                  className="label flex h-12 w-12 cursor-pointer items-center justify-center border border-line-strong text-bone disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <span
                  className="w-8 text-center font-mono text-lg text-bone"
                  aria-live="polite"
                >
                  {effectiveQuantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() =>
                    setQuantity(Math.min(maxQuantity, effectiveQuantity + 1))
                  }
                  disabled={effectiveQuantity >= maxQuantity}
                  className="label flex h-12 w-12 cursor-pointer items-center justify-center border border-line-strong text-bone disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
                <span className="label ml-auto text-ash">
                  Total {formatINR(totalPaise)}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="checkout-name" className="label block text-ash">
                  Full name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Your name"
                  className="mt-2 h-12 w-full border border-line-strong bg-void px-3 text-sm text-bone placeholder:text-ash/60 focus:border-violet focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="checkout-email" className="label block text-ash">
                  Email
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="mt-2 h-12 w-full border border-line-strong bg-void px-3 text-sm text-bone placeholder:text-ash/60 focus:border-violet focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="checkout-phone" className="label block text-ash">
                  Phone <span className="normal-case">(optional)</span>
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+91 …"
                  className="mt-2 h-12 w-full border border-line-strong bg-void px-3 text-sm text-bone placeholder:text-ash/60 focus:border-violet focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-5 border border-danger-line bg-danger/10 px-3 py-2 text-sm text-bone"
              >
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="mt-5 border border-line-strong bg-void px-3 py-2 text-sm text-ash"
              >
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || verifying}
              className="label mt-6 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 border border-violet bg-violet px-5 text-bone uppercase transition-colors duration-300 hover:bg-violet-deep disabled:cursor-progress disabled:opacity-60"
            >
              {verifying
                ? "Verifying payment…"
                : busy
                  ? "Opening secure checkout…"
                  : `Pay ${formatINR(totalPaise)}`}
            </button>
            <p className="mt-4 text-center text-xs leading-relaxed text-ash">
              Secure checkout by Razorpay. Your ticket is issued only after the server
              verifies the payment, then emailed to you.
            </p>
          </form>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-line px-6 py-4">
        <span className="label text-ash">ENTRY / ONE SCAN</span>
        <span className="label text-ash">001</span>
      </div>
    </div>
  );
}
