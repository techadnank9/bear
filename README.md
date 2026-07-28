# Negotia

Luxury hotel booking concept app that compares OTA prices and simulates an AI-driven rate negotiation with the hotel.

## What it does

Negotia is a demo/MVP travel app. A user searches a destination and dates, browses a curated list of hotels with prices scraped/mocked from multiple OTAs (Booking.com, Expedia, Agoda, Hotels.com), and can trigger a "negotiation" that is meant to contact the hotel directly for a better rate. The negotiation pipeline (contact discovery, outreach email, voice call, status updates) is stubbed out in `POST /api/negotiate` with simulated client-side statuses — the actual scraping/outreach integrations are not wired up yet.

Access is gated behind Stack Auth accounts and a credits system: users consume a "negotiation credit" per negotiation attempt, purchasable either through Stripe checkout or a Solana/crypto payment flow (`PhantomPayment` component, `/api/payments/crypto-intent`, `/api/payments/crypto-confirm`), the latter using a placeholder/simulated transaction rather than a real Solana integration.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Stack Auth (`@stackframe/stack`) for authentication and per-user "item" credit balances
- Svix (webhook verification for Stack Auth events)
- Stripe (checkout flow, referenced in `StripePricing.tsx`)
- Phantom/Solana wallet flow for crypto payments (`PhantomPayment.tsx`)

## Project structure

```text
src/
├── app/
│   ├── page.tsx                      landing/search page
│   ├── results/page.tsx              hotel search results
│   ├── negotiation/[id]/page.tsx     negotiation status page
│   ├── dashboard/, account/, pricing/
│   ├── sign-in/, sign-up/, handler/[...stack]/   Stack Auth pages
│   └── api/
│       ├── hotels/search/route.ts        mock hotel + OTA price data
│       ├── locations/autocomplete/route.ts
│       ├── negotiate/route.ts            starts a (simulated) negotiation, decrements credits
│       ├── payments/crypto-intent|confirm/route.ts   Solana payment stubs
│       └── webhooks/stack/route.ts       Stack Auth webhook handler
├── components/     HotelCard, Navbar, NegotiationTracker, PhantomPayment, SearchForm, StripePricing
└── stack/          Stack Auth client/server setup
```

## Getting started

```bash
npm install
cp .env.example .env.local   # if present, fill in Stack Auth / Stripe keys
npm run dev
```

Open `http://localhost:3000`.

## Status

Prototype/demo stage: hotel data and OTA prices are hardcoded mocks, and the negotiation and crypto-payment flows are simulated rather than connected to real external services.
