import type { Metadata } from "next";
import Link from "next/link";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionReveals } from "@/components/motion/SectionReveals";
import { siteConfig } from "@/data/site";
import {
  getEventArtists,
  getEventDate,
  getEventEntry,
  getEventTime,
  getEventVenue,
  isEventAnnounced,
  isTicketActionable,
  nextEvent,
} from "@/data/events";

const ogImage = {
  url: "/brand/og.jpg",
  width: 1200,
  height: 630,
  alt: "OFFGRID NATION — an underground frequency.",
};

export const metadata: Metadata = {
  title: "Tickets",
  description:
    "Entry to OFFGRID NATION Edition 001. Checkout, ticket delivery and the door process — opening only when the signal is confirmed.",
  alternates: { canonical: "/tickets" },
  openGraph: {
    title: "Tickets — OFFGRID NATION",
    description: "Entry to OFFGRID NATION Edition 001. Checkout opens with the signal.",
    url: "/tickets",
    siteName: siteConfig.name,
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tickets — OFFGRID NATION",
    description: "Entry to OFFGRID NATION Edition 001. Checkout opens with the signal.",
    images: [ogImage.url],
  },
};

const steps = [
  {
    index: "01",
    title: "Reserve",
    copy: "When the edition is announced, choose your entry and quantity here. The price is confirmed on this page before any payment.",
  },
  {
    index: "02",
    title: "Pay",
    copy: "Checkout runs through Razorpay. Payment is verified on the server before an entry is issued — never from the browser alone.",
  },
  {
    index: "03",
    title: "Arrive",
    copy: "A unique ticket arrives by email. One scan at the door, one entry. No screenshots, no name lists at the entrance.",
  },
];

export default function TicketsPage() {
  const event = nextEvent;
  const announced = isEventAnnounced(event);
  const actionable = isTicketActionable(event);
  const entry = getEventEntry(event);
  const status = announced ? "SIGNAL LIVE" : "AWAITING SIGNAL";
  const date = getEventDate(event);
  const time = getEventTime(event);
  const venue = getEventVenue(event);
  const lineup = getEventArtists(event);

  const details = [
    { label: "Edition", value: event.edition },
    { label: "Date", value: date },
    { label: "Time", value: time },
    { label: "Location", value: venue },
    { label: "Line-up", value: lineup },
    { label: "Entry", value: entry },
  ];

  return (
    <div className="tickets-page relative overflow-hidden pt-[var(--nav-h)]">
      <div
        className="tickets-glow pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      <section aria-labelledby="tickets-title" className="relative border-b border-line">
        <div className="shell py-16 md:py-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionLabel index="TICKETS">Entry</SectionLabel>
            <span className="label flex items-center gap-2 text-ash">
              <span className="h-1 w-1 rounded-full bg-violet" aria-hidden="true" />
              Edition {event.edition} / {status}
            </span>
          </div>

          <div className="mt-12 grid gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <h1 id="tickets-title" className="display max-w-3xl text-section">
                The door opens with the signal
                <span className="text-violet">.</span>
              </h1>

              <p data-reveal className="mt-7 max-w-lg text-ash">
                Edition {event.edition} is not on sale yet. When the next transmission is
                confirmed, checkout lives here — secure payment, a unique ticket and a
                confirmation in your inbox. No payment is taken before that moment.
              </p>

              <div
                data-reveal
                data-reveal-delay="0.08"
                className="mt-12 grid gap-px border border-line bg-line sm:grid-cols-3"
              >
                {details.map((item) => (
                  <div className="bg-void p-5" key={item.label}>
                    <p className="label text-ash">{item.label}</p>
                    <p className="mt-2 text-sm leading-snug text-bone">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
                <Link
                  href="/#events"
                  className="label inline-flex min-h-11 items-center gap-2 text-bone transition-colors hover:text-violet-light"
                >
                  Back to the transmission <span aria-hidden="true">↗</span>
                </Link>
                <p className="label text-ash">
                  No payment is accepted in the unannounced state.
                </p>
              </div>
            </div>

            <aside className="lg:col-span-5 lg:pt-2" data-reveal data-reveal-delay="0.12">
              <div className="ticket-pass">
                <div className="flex items-center justify-between gap-4 border-b border-dashed border-line-strong px-6 py-5">
                  <span className="label text-bone">OFFGRID NATION</span>
                  <span className="label text-ash">ED. {event.edition}</span>
                </div>

                <div className="px-6 py-8">
                  <p className="label text-ash">Entry</p>
                  <p className="display mt-3 text-4xl text-bone">
                    {event.price ?? "TBA"}
                  </p>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-ash">
                    The price and entry type will be confirmed only when the edition is
                    announced.
                  </p>

                  <dl className="mt-8 border-t border-line">
                    <div className="flex items-center justify-between gap-4 border-b border-line py-3">
                      <dt className="label text-ash">Status</dt>
                      <dd className="label text-bone">{entry}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-b border-line py-3">
                      <dt className="label text-ash">Delivery</dt>
                      <dd className="label text-bone">Email</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-b border-line py-3">
                      <dt className="label text-ash">Payment</dt>
                      <dd className="label text-bone">Razorpay</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    disabled={!actionable}
                    className="label mt-8 flex min-h-12 w-full items-center justify-center border border-line-strong px-5 text-ash disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {actionable ? "Continue to checkout" : entry}
                  </button>
                  <p className="mt-4 text-center text-xs leading-relaxed text-ash">
                    {actionable
                      ? "Secure checkout. Your ticket is delivered after payment verification."
                      : "This page is ready for checkout. It opens only when the edition is confirmed."}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-line px-6 py-4">
                  <span className="label text-ash">ENTRY / ONE SCAN</span>
                  <span className="label text-ash">001</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="entry-process-title"
        className="relative border-b border-line"
      >
        <div className="shell section-pad">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionLabel index="—">The process</SectionLabel>
            <span className="label text-ash">Three steps. No noise.</span>
          </div>
          <h2
            id="entry-process-title"
            data-reveal
            className="display mt-10 max-w-3xl text-section"
          >
            From the signal to the door<span className="text-violet">.</span>
          </h2>
          <ol className="mt-12 grid gap-px border border-line bg-line md:grid-cols-3">
            {steps.map((step) => (
              <li key={step.index} data-reveal className="bg-void p-6 md:p-8">
                <span className="label text-violet-light">{step.index}</span>
                <h3 className="display mt-6 text-2xl text-bone md:text-3xl">
                  {step.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-ash">{step.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="payments-title"
        className="relative border-b border-line bg-ink"
      >
        <div className="shell section-pad grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel index="—">Behind the door</SectionLabel>
            <h2 id="payments-title" data-reveal className="display mt-8 text-section">
              Payment. Ticket. Entry<span className="text-violet">.</span>
            </h2>
          </div>
          <div className="self-end lg:col-span-6 lg:col-start-7">
            <p data-reveal className="max-w-lg text-ash">
              Razorpay handles the payment. Our server verifies the payment signature and
              the payment provider&apos;s server webhook before a ticket is issued. Your
              unique ticket is then sent to the email address used at checkout.
            </p>
            <div className="mt-8 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
              <p className="label text-ash">Server-verified payment</p>
              <p className="label text-ash">One unique ticket per entry</p>
              <p className="label text-ash">Email delivery</p>
              <p className="label text-ash">One scan at the door</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative">
        <div className="shell py-16 md:py-20">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="label text-ash">Until the signal</p>
              <p className="display mt-3 max-w-xl text-3xl text-bone md:text-4xl">
                Stay close to the frequency.
              </p>
            </div>
            <Link
              href="/"
              className="label inline-flex min-h-11 items-center gap-2 text-bone transition-colors hover:text-violet-light"
            >
              Back to home <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <SectionReveals />
    </div>
  );
}
