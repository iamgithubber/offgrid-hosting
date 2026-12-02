# Tickets & checkout — implementation outline

> The ticket route is separate from the one-page home: `/tickets`. This is the build plan for turning that route into a real Razorpay checkout that issues a unique ticket by email. No payment keys are connected yet and no payment is accepted in the current unannounced state.

## Current state

- `/tickets` is a real page with the same nav, footer, typography and security headers as the rest of the site.
- The ticket pass, event states and checkout copy are driven by `src/data/events.ts`.
- Edition 001 has a confirmed date (06 February 2027), but the full edition is not announced and ticket sales are not active. The checkout button is disabled and shows `ENTRY OPENS SOON`.
- The home event panel links to `/tickets`; the header/mobile menu Tickets link goes to `/tickets`.
- The opening film is home-only. A direct `/tickets` visit never shows the film overlay.
- No payment details are collected, no checkout link is exposed and no ticket is invented.

## Product flow

1. Visitor opens `/tickets` and sees the confirmed event state.
2. Once the edition is on sale, they choose an entry type/quantity and submit the checkout form.
3. The **server** calculates the amount from server-side ticket data and creates a Razorpay order. The browser never decides the price.
4. Razorpay Checkout completes with the order.
5. The server verifies the Razorpay signature and the payment record/webhook.
6. Only after verification, the server issues a unique ticket, stores it, signs its QR payload and sends it by email.
7. The buyer presents the emailed ticket at the door. The door scanner verifies the ticket and marks it used once.

The checkout screen must always handle these states explicitly:

`unannounced → on-sale → payment pending → paid / failed → ticket issued → email delivered → scanned / refunded / cancelled`

## Recommended architecture

- **Next.js route handlers / server actions** for order creation, verification, webhook handling and resend.
- **Razorpay Orders API** for server-created orders. Use Razorpay Checkout for the payment UI.
- **Postgres/Supabase** for events, ticket inventory, orders and tickets. The database is the source of truth for capacity and issuance.
- **Transactional email** (Resend, Postmark or Supabase email) for the ticket.
- **Signed QR payloads** so a ticket can be verified without exposing a database ID or a guessable URL.
- **Idempotency keys** on order creation and payment processing, plus a unique constraint on `provider_payment_id`.

Keep all secrets server-only. `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, database service credentials, email API keys and ticket signing keys must never reach the browser.

## Suggested data model

```text
events            id, edition, starts_at, venue, status, capacity
ticket_types      id, event_id, name, price_minor, currency, capacity, active
orders            id, event_id, buyer_email, buyer_name, amount_minor, currency,
                  status, razorpay_order_id, razorpay_payment_id, idempotency_key,
                  created_at, paid_at
tickets           id, order_id, event_id, ticket_type_id, ticket_code, qr_nonce,
                  status (issued|scanned|void|refunded), issued_at, scanned_at,
                  scanned_by
email_deliveries  id, ticket_id, provider_message_id, status, attempted_at
webhook_events    provider_event_id, type, payload_hash, processed_at
```

Important constraints:

- One order can produce one or more tickets, but each ticket has exactly one order.
- `ticket_code` and `qr_nonce` are random and unguessable.
- `razorpay_payment_id` is unique.
- Stock is reserved in a database transaction; never trust a client quantity.
- A paid webhook/verification can be processed twice without issuing duplicate tickets.

## Server endpoints / actions

```text
POST /api/checkout/order
  body: { eventId, ticketTypeId, quantity, email, name }
  server: validate event is on-sale, validate stock, create Razorpay order,
          insert pending order, return order id + key id

POST /api/checkout/verify
  body: { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature }
  server: verify HMAC signature, load the pending order, verify amount,
          confirm payment with Razorpay, issue tickets idempotently

POST /api/webhooks/razorpay
  server: verify X-Razorpay-Signature against the raw body,
          record the event id, process payment.captured / payment.failed,
          issue tickets idempotently

POST /api/tickets/resend
  server: authenticated/limited resend to the order email
```

The verification endpoint and the webhook should call the same **idempotent fulfilment function**. Whichever arrives first issues the tickets; the other becomes a no-op.

## Ticket issuance

After a verified payment:

1. Begin a transaction.
2. Re-check the order is not already fulfilled.
3. Generate a random ticket code and QR nonce for every entry.
4. Insert the tickets.
5. Mark the order paid with the provider payment id.
6. Commit.
7. Add the ticket PDF/Apple Wallet-ready payload and the ticket code to the email.
8. Send the email and store the provider message id.
9. If email delivery fails, retry from a queue with a bounded retry policy. Never issue a second ticket just because the email failed.

The email should contain the event details, ticket code, a signed QR/scannable ticket, the buyer email and a support/refund note. Do not send a raw database URL or a bearer credential.

## Door scanning

- Scan the signed QR, verify the signature and fetch the ticket.
- Reject unknown, void, refunded or already-scanned tickets.
- Mark `scanned_at` and `scanned_by` atomically; show the ticket holder name/entry once.
- Keep a staff-only door view and an audit trail.
- Treat a screenshot as the same ticket; the single-scan rule is enforced server-side.

## Razorpay and environment variables

Add these only in the deployment/host environment, never in git:

```bash
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
TICKET_SIGNING_SECRET=
TICKET_FROM_EMAIL=
NEXT_PUBLIC_SITE_URL=
```

Use test-mode keys for preview and staging. Subscribe the webhook to at least `payment.captured`, `payment.failed` and any refund events. Keep a separate test account and test cards.

## Security checklist

- Server-side price/capacity calculation only.
- Verify Razorpay signatures on the server; never trust a client “success” callback.
- Verify webhook signatures against the raw body.
- Rate-limit order creation, verification, resend and the webhook.
- Store only the minimum buyer data; protect email/PII with row-level security and least-privilege service keys.
- Do not log full card data, secret keys or full signed payloads.
- Use idempotency and unique payment/ticket constraints.
- Do not expose ticket codes in analytics or referrer-sensitive URLs.
- Add a refund/void path and a support contact.
- Add a clear terms/age policy once the real event details exist.

## UI wiring when checkout goes live

- Replace the disabled pass button with the Razorpay checkout trigger.
- Show quantity/entry type, total and the buyer email before payment.
- Add payment-pending, success, failure and email-sent states.
- Add a “resend ticket” control and a support path.
- Keep the unannounced and sold-out states exactly as explicit as they are now.
- Add an on-sale test to `qa:responsive`, `qa:a11y` and a checkout-specific Playwright mock (Razorpay signature and webhook mocked; no real charge).

## Suggested implementation order

1. Create the database schema and server-side event/ticket type reads.
2. Build `/api/checkout/order` and `/api/checkout/verify` with test Razorpay keys.
3. Build the idempotent fulfilment/ticket issuance function.
4. Build the signed QR + email delivery.
5. Wire the `/tickets` button and add the checkout states.
6. Add the webhook and door-scanner verification.
7. Test with Razorpay test payments, duplicate callbacks, email failure and duplicate scans.
8. Only then set `ticketStatus: "on-sale"` and a real ticket URL/price in `src/data/events.ts`.
