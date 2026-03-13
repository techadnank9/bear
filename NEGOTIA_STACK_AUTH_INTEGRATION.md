# Negotia — Stack Auth Integration Guide

> **Complete integration blueprint for adding authentication, dashboard management, and Phantom wallet payments to Negotia using [Stack Auth](https://docs.stack-auth.com).**

---

## Table of Contents

1. [Architecture](#architecture)
2. [Project Setup](#project-setup)
3. [Authentication](#authentication)
4. [Dashboard Configuration](#dashboard-configuration)
5. [Payments — Phantom Wallet](#payments--phantom-wallet)
6. [Payments — Stripe (Negotiation Credits)](#payments--stripe-negotiation-credits)
7. [Protecting Routes & API Endpoints](#protecting-routes--api-endpoints)
8. [User Metadata & Negotiation State](#user-metadata--negotiation-state)
9. [Webhooks — Syncing Users to Supabase/Neon](#webhooks--syncing-users-to-supabaseneon)
10. [Production Checklist](#production-checklist)
11. [Full File Map](#full-file-map)

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Negotia (Next.js)                   │
│                                                         │
│  ┌────────────┐  ┌──────────────┐  ┌────────────────┐  │
│  │  Search &   │  │  Negotiation │  │  Payments &    │  │
│  │  Results    │  │  Status &    │  │  Credits       │  │
│  │  Pages      │  │  Dashboard   │  │  Pages         │  │
│  └──────┬──────┘  └──────┬───────┘  └───────┬────────┘  │
│         └────────────────┼──────────────────┘           │
│                          │                              │
│              ┌───────────┼───────────┐                  │
│              │  Stack Auth Provider  │                  │
│              └───────────┬───────────┘                  │
└──────────────────────────┼──────────────────────────────┘
                           │
           ┌───────────────┼────────────────┐
           │               │                │
     ┌─────▼──────┐ ┌─────▼───────┐ ┌──────▼───────┐
     │ Stack Auth  │ │   Stripe    │ │   Phantom    │
     │ API + Dash  │ │  Checkout   │ │   Wallet     │
     │ (Auth/JWT)  │ │  (Credits)  │ │  (SOL/SPL)   │
     └─────────────┘ └─────────────┘ └──────────────┘
           │
     ┌─────▼──────┐
     │  Webhooks  │──► PostgreSQL (Supabase / Neon)
     └────────────┘
```

### Service Map

| Service              | URL / Tool                  | Role in Negotia                              |
| -------------------- | --------------------------- | -------------------------------------------- |
| Stack Auth Docs      | `docs.stack-auth.com`       | SDK reference                                |
| Stack Auth Dashboard | `app.stack-auth.com`        | User admin, analytics, payment config        |
| Stack Auth MCP       | `mcp.stack-auth.com`        | AI/IDE tooling                               |
| Phantom Wallet       | `tryphantom.io`             | Crypto payments (SOL)                        |
| Stripe               | via Stack Auth Payments app | Credit card payments for negotiation credits |

---

## Project Setup

### 1. Scaffold

```bash
npx @stackframe/stack-cli@latest init
```

Select **Next.js (App Router)**. The CLI creates:

```
app/handler/[...stack]/page.tsx   ← auth handler routes
app/loading.tsx                   ← loading boundary
stack/server.ts                   ← StackServerApp instance
stack/client.ts                   ← StackClientApp instance
layout.tsx                        ← updated with StackProvider
```

### 2. Install Additional Dependencies

```bash
npm install @stackframe/stack        # already added by CLI
npm install svix                     # webhook signature verification
```

### 3. Environment Variables

Create `.env.local`:

```env
# Stack Auth (from app.stack-auth.com → API Keys)
NEXT_PUBLIC_STACK_PROJECT_ID=your-project-id
NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=your-publishable-key
STACK_SECRET_SERVER_KEY=your-secret-server-key

# Webhook (from Dashboard → Webhooks → endpoint secret)
WEBHOOK_SECRET=whsec_...

# Database
DATABASE_URL=postgresql://...

# External APIs (hotel data, email, voice)
RAPIDAPI_KEY=...
RESEND_API_KEY=...
VAPI_API_KEY=...
```

> **Security:** `STACK_SECRET_SERVER_KEY` and `WEBHOOK_SECRET` must never be exposed to the browser. Only `NEXT_PUBLIC_*` keys are safe client-side.

### 4. Stack App Instances

**`stack/server.ts`**

```typescript
import { StackServerApp } from '@stackframe/stack';

export const stackServerApp = new StackServerApp({
  tokenStore: 'nextjs-cookie',
});
```

**`stack/client.ts`**

```typescript
import { StackClientApp } from '@stackframe/stack';

export const stackClientApp = new StackClientApp({
  tokenStore: 'nextjs-cookie',
});
```

### 5. Root Layout

```tsx
// app/layout.tsx
import { StackProvider, StackTheme } from '@stackframe/stack';
import { stackClientApp } from '@/stack/client';
import './globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='en'>
      <body>
        <StackProvider app={stackClientApp}>
          <StackTheme>{children}</StackTheme>
        </StackProvider>
      </body>
    </html>
  );
}
```

### 6. Auth Handler

```tsx
// app/handler/[...stack]/page.tsx
import { StackHandler } from '@stackframe/stack';
import { stackServerApp } from '@/stack/server';

export default function Handler(props: any) {
  return <StackHandler fullPage app={stackServerApp} {...props} />;
}
```

---

## Authentication

### Sign-In / Sign-Up Pages

Use Stack's pre-built components or link directly to the handler routes.

**Dedicated sign-in page:**

```tsx
// app/sign-in/page.tsx
import { SignIn } from '@stackframe/stack';

export default function SignInPage() {
  return (
    <div className='flex min-h-screen items-center justify-center'>
      <SignIn />
    </div>
  );
}
```

**Dedicated sign-up page:**

```tsx
// app/sign-up/page.tsx
import { SignUp } from '@stackframe/stack';

export default function SignUpPage() {
  return (
    <div className='flex min-h-screen items-center justify-center'>
      <SignUp />
    </div>
  );
}
```

### OAuth Providers

Enable in **Dashboard → Auth Methods**. Recommended for Negotia:

- **Google** — most travelers have a Google account
- **GitHub** — appeals to digital nomads / startup founders
- **Apple** — iOS/Safari users

### Navbar with User Button

```tsx
// components/Navbar.tsx
'use client';
import { useUser, useStackApp, UserButton } from '@stackframe/stack';

export function Navbar() {
  const user = useUser();
  const app = useStackApp();

  return (
    <nav className='flex items-center justify-between px-6 py-4 border-b'>
      <a href='/' className='text-xl font-bold'>
        Negotia
      </a>
      <div className='flex items-center gap-4'>
        {user ? (
          <>
            <a href='/dashboard'>My Negotiations</a>
            <UserButton />
          </>
        ) : (
          <>
            <button onClick={() => app.redirectToSignIn()}>Sign In</button>
            <button onClick={() => app.redirectToSignUp()}>Get Started</button>
          </>
        )}
      </div>
    </nav>
  );
}
```

### Getting the Current User

**Client Component (reactive — re-renders on changes):**

```tsx
'use client';
import { useUser } from '@stackframe/stack';

export default function DashboardPage() {
  const user = useUser({ or: 'redirect' }); // redirects if not logged in
  return <h1>Welcome, {user.displayName ?? user.primaryEmail}</h1>;
}
```

**Server Component (single fetch on page load):**

```tsx
import { stackServerApp } from '@/stack/server';

export default async function DashboardPage() {
  const user = await stackServerApp.getUser({ or: 'redirect' });
  return <h1>Welcome, {user.displayName}</h1>;
}
```

---

## Dashboard Configuration

Configure these sections in **[app.stack-auth.com](https://app.stack-auth.com)** for Negotia:

### Auth Methods

| Method           | Enable?     | Notes                              |
| ---------------- | ----------- | ---------------------------------- |
| Email + Password | Yes         | Primary sign-up method             |
| Magic Link       | Yes         | Frictionless for returning users   |
| Google OAuth     | Yes         | Largest user base                  |
| GitHub OAuth     | Optional    | Developer-focused travelers        |
| Apple OAuth      | Optional    | iOS users                          |
| 2FA (TOTP)       | Recommended | Protect accounts with payment info |
| Passkeys         | Optional    | Modern passwordless flow           |

### Domain & Handlers

- Add your production domain (e.g., `negotia.app`)
- Disable **"Allow all localhost callbacks"** before launch

### Emails

- Configure custom SMTP (Resend / SendGrid) so emails come from `@negotia.app`
- Customize templates for sign-up verification, password reset, payment receipts

### Webhooks

Add endpoint: `https://negotia.app/api/webhooks/stack`

Subscribe to:

- `user.created` — provision default credits in your DB
- `user.updated` — sync profile changes
- `user.deleted` — clean up negotiation data

### Analytics

Use the built-in analytics dashboard to track:

- Sign-up funnel conversion
- Active users
- Session replays for UX debugging

---

## Payments — Phantom Wallet

Per the PRD, Negotia uses **Phantom wallet** as the primary payment method. Users pay with SOL (Solana) to purchase negotiation credits.

### Flow

```
User authenticated (Stack Auth)
    │
    ▼
Connect Phantom wallet
    │
    ▼
Select credit package (e.g., 5 negotiations = 0.1 SOL)
    │
    ▼
Sign & send Solana transaction via Phantom
    │
    ▼
Backend verifies on-chain transaction
    │
    ▼
Grant negotiation credits via Stack Auth Items
    │
    ▼
User sees updated credit balance
```

### Client: Phantom Payment Component

```tsx
// components/PhantomPayment.tsx
'use client';
import { useUser } from '@stackframe/stack';
import { useState } from 'react';

interface CreditPackage {
  credits: number;
  solPrice: number;
  label: string;
}

const PACKAGES: CreditPackage[] = [
  { credits: 1, solPrice: 0.02, label: '1 Negotiation' },
  { credits: 5, solPrice: 0.08, label: '5 Negotiations' },
  { credits: 20, solPrice: 0.25, label: '20 Negotiations' },
];

export function PhantomPayment() {
  const user = useUser({ or: 'redirect' });
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [purchasing, setPurchasing] = useState(false);

  const connectPhantom = async () => {
    if (typeof window === 'undefined') return;
    const provider = (window as any).phantom?.solana;
    if (!provider?.isPhantom) {
      window.open('https://phantom.app/', '_blank');
      return;
    }
    const resp = await provider.connect();
    setWalletAddress(resp.publicKey.toString());
  };

  const handlePurchase = async (pkg: CreditPackage) => {
    if (!walletAddress) return;
    setPurchasing(true);

    try {
      const provider = (window as any).phantom?.solana;

      // 1. Request a prepared transaction from the backend
      const intentRes = await fetch('/api/payments/crypto-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-stack-access-token': (await user.getAuthJson()).accessToken,
        },
        body: JSON.stringify({ credits: pkg.credits, solPrice: pkg.solPrice }),
      });
      const { transaction: serializedTx } = await intentRes.json();

      // 2. Sign and send via Phantom
      const { signature } = await provider
        .signAndSendTransaction
        /* deserialize serializedTx with @solana/web3.js */
        ();

      // 3. Confirm on backend — credits are granted server-side
      const confirmRes = await fetch('/api/payments/crypto-confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-stack-access-token': (await user.getAuthJson()).accessToken,
        },
        body: JSON.stringify({ signature, credits: pkg.credits }),
      });

      if (confirmRes.ok) {
        alert(`Success! ${pkg.credits} negotiation credits added.`);
      }
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className='space-y-4'>
      {!walletAddress ? (
        <button
          onClick={connectPhantom}
          className='px-4 py-2 bg-purple-600 text-white rounded-lg'
        >
          Connect Phantom Wallet
        </button>
      ) : (
        <div className='space-y-3'>
          <p className='text-sm text-gray-500'>
            Wallet: {walletAddress.slice(0, 4)}...{walletAddress.slice(-4)}
          </p>
          {PACKAGES.map((pkg) => (
            <button
              key={pkg.credits}
              disabled={purchasing}
              onClick={() => handlePurchase(pkg)}
              className='block w-full px-4 py-3 border rounded-lg hover:bg-gray-50'
            >
              {pkg.label} — {pkg.solPrice} SOL
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

### Server: Verify & Grant Credits

```typescript
// app/api/payments/crypto-confirm/route.ts
import { stackServerApp } from '@/stack/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  // Authenticate the request
  const user = await stackServerApp.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { signature, credits } = await request.json();

  if (!signature || typeof credits !== 'number' || credits <= 0) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  // Verify the Solana transaction on-chain (use @solana/web3.js)
  const confirmed = await verifySolanaTransaction(signature);
  if (!confirmed) {
    return NextResponse.json(
      { error: 'Transaction not confirmed' },
      { status: 400 },
    );
  }

  // Grant negotiation credits via Stack Auth Items
  const item = await user.getItem('negotiation_credits');
  await item.set({ quantity: item.quantity + credits });

  // Store transaction reference in server metadata
  const existingTxs = (user.serverMetadata as any)?.cryptoTransactions ?? [];
  await user.update({
    serverMetadata: {
      ...user.serverMetadata,
      cryptoTransactions: [
        ...existingTxs,
        { signature, credits, timestamp: new Date().toISOString() },
      ],
    },
  });

  return NextResponse.json({
    success: true,
    newBalance: item.quantity + credits,
  });
}

async function verifySolanaTransaction(signature: string): Promise<boolean> {
  // Implement with @solana/web3.js — confirm transaction on mainnet/devnet
  // Return true only if the transaction is finalized and pays the correct amount
  // to your treasury wallet
  return false; // placeholder
}
```

### Server: Prepare Transaction Intent

```typescript
// app/api/payments/crypto-intent/route.ts
import { stackServerApp } from '@/stack/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const user = await stackServerApp.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { credits, solPrice } = await request.json();

  // Build a Solana transaction that transfers `solPrice` SOL
  // from the user's wallet to your treasury wallet.
  // Serialize and return it for the client to sign via Phantom.

  const transaction = buildSolanaTransferTransaction(solPrice);

  return NextResponse.json({ transaction });
}

function buildSolanaTransferTransaction(solAmount: number): string {
  // Implement with @solana/web3.js
  // Create a SystemProgram.transfer instruction
  // Return base64-encoded serialized transaction
  return ''; // placeholder
}
```

---

## Payments — Stripe (Negotiation Credits)

Stack Auth's built-in Payments app can serve as a **secondary** payment method for users who prefer credit cards.

### Setup in Dashboard

1. **Apps → Payments → Enable**
2. **Payments → Settings** → Connect your Stripe account
3. **Payments → Product Lines** → Create `"Negotiation Credits"` product line
4. **Payments → Products & Items** → Create products:

| Product           | Price     | Items Granted               |
| ----------------- | --------- | --------------------------- |
| 1 Negotiation     | $1.99     | `negotiation_credits` × 1   |
| 5 Negotiations    | $7.99     | `negotiation_credits` × 5   |
| 20 Negotiations   | $24.99    | `negotiation_credits` × 20  |
| Unlimited Monthly | $49.99/mo | `negotiation_credits` × 999 |

5. Enable **Test Mode** during development

### Stripe Checkout Integration

```tsx
// components/StripePricing.tsx
'use client';
import { useUser } from '@stackframe/stack';

const STRIPE_PRODUCTS = [
  { id: 'prod_1_negotiation', label: '1 Negotiation', price: '$1.99' },
  { id: 'prod_5_negotiations', label: '5 Negotiations', price: '$7.99' },
  { id: 'prod_20_negotiations', label: '20 Negotiations', price: '$24.99' },
  {
    id: 'prod_unlimited_monthly',
    label: 'Unlimited (Monthly)',
    price: '$49.99/mo',
  },
];

export function StripePricing() {
  const user = useUser({ or: 'redirect' });

  const handleCheckout = async (productId: string) => {
    const url = await user.createCheckoutUrl({ productId });
    window.location.href = url;
  };

  return (
    <div className='grid grid-cols-2 gap-4'>
      {STRIPE_PRODUCTS.map((p) => (
        <button
          key={p.id}
          onClick={() => handleCheckout(p.id)}
          className='p-4 border rounded-lg hover:border-blue-500'
        >
          <p className='font-semibold'>{p.label}</p>
          <p className='text-gray-500'>{p.price}</p>
        </button>
      ))}
    </div>
  );
}
```

### Hybrid Pricing Page (Phantom + Stripe)

```tsx
// app/pricing/page.tsx
'use client';
import { useUser } from '@stackframe/stack';
import { PhantomPayment } from '@/components/PhantomPayment';
import { StripePricing } from '@/components/StripePricing';

export default function PricingPage() {
  const user = useUser({ or: 'redirect' });
  const credits = user.useItem('negotiation_credits');

  return (
    <div className='max-w-2xl mx-auto py-12 px-4'>
      <h1 className='text-3xl font-bold mb-2'>Buy Negotiation Credits</h1>
      <p className='text-gray-500 mb-8'>
        Current balance: <strong>{credits.nonNegativeQuantity}</strong>{' '}
        negotiations remaining
      </p>

      <section className='mb-10'>
        <h2 className='text-xl font-semibold mb-4'>
          Pay with Crypto (Phantom)
        </h2>
        <PhantomPayment />
      </section>

      <div className='border-t my-8' />

      <section>
        <h2 className='text-xl font-semibold mb-4'>Pay with Card (Stripe)</h2>
        <StripePricing />
      </section>
    </div>
  );
}
```

### Reading Credit Balance Anywhere

```tsx
// Real-time (client component)
const user = useUser({ or: 'redirect' });
const credits = user.useItem('negotiation_credits');
// credits.nonNegativeQuantity → number of available negotiations

// Async (server component or API route)
const user = await stackServerApp.getUser({ or: 'redirect' });
const credits = await user.getItem('negotiation_credits');
// credits.quantity → current balance
```

---

## Protecting Routes & API Endpoints

### Protected Pages

Every page that shows user-specific data must protect itself.

**Search page** — public (no auth needed)

**Dashboard / Negotiation Status / Results** — protected:

```tsx
// app/dashboard/page.tsx
'use client';
import { useUser } from '@stackframe/stack';

export default function NegotiationDashboard() {
  const user = useUser({ or: 'redirect' });
  // ... render negotiations
}
```

### Middleware (Protect `/dashboard/*` and `/api/*`)

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import { stackServerApp } from '@/stack/server';

export async function middleware(request: NextRequest) {
  const user = await stackServerApp.getUser();
  if (!user) {
    return NextResponse.redirect(new URL('/handler/sign-in', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/negotiation/:path*', '/pricing/:path*'],
};
```

### API Route Protection + Credit Consumption

```typescript
// app/api/negotiate/route.ts
import { stackServerApp } from '@/stack/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  // 1. Authenticate
  const user = await stackServerApp.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Consume 1 negotiation credit (atomic — prevents double-spending)
  const item = await user.getItem('negotiation_credits');
  const success = await item.tryDecreaseQuantity(1);
  if (!success) {
    return NextResponse.json(
      { error: 'Insufficient credits. Purchase more to continue.' },
      { status: 402 },
    );
  }

  // 3. Parse request
  const { hotelId, checkIn, checkOut, websitePrice } = await request.json();

  // 4. Start the negotiation pipeline
  //    - Discover hotel contact info
  //    - Send email via Resend/SendGrid
  //    - Initiate voice call via Vapi/Retell
  //    - Store negotiation record in DB
  const negotiation = await startNegotiation({
    userId: user.id,
    hotelId,
    checkIn,
    checkOut,
    websitePrice,
  });

  return NextResponse.json({ negotiationId: negotiation.id });
}
```

---

## User Metadata & Negotiation State

Use Stack Auth metadata to store lightweight user preferences. Heavy data (negotiations, outreach attempts) belongs in PostgreSQL.

### Client Metadata (readable + writable from client)

```typescript
// Store user preferences
await user.update({
  clientMetadata: {
    preferredCurrency: 'USD',
    defaultGuests: 2,
    onboarded: true,
  },
});

// Read
const prefs = user.clientMetadata as {
  preferredCurrency?: string;
  defaultGuests?: number;
  onboarded?: boolean;
};
```

### Server Metadata (server-only — hidden from client)

```typescript
// Store sensitive references
await user.update({
  serverMetadata: {
    stripeCustomerId: 'cus_xxx',
    phantomWallet: '7xKX...',
    totalNegotiations: 42,
    cryptoTransactions: [
      { signature: '5xYz...', credits: 5, timestamp: '2026-03-13T...' },
    ],
  },
});
```

### Onboarding Gate

```tsx
// app/dashboard/page.tsx
'use client';
import { useUser } from '@stackframe/stack';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const user = useUser({ or: 'redirect' });
  const router = useRouter();
  const onboarded = (user.clientMetadata as any)?.onboarded === true;

  if (!onboarded) {
    router.push('/onboarding');
    return null;
  }

  return <div>{/* negotiation dashboard */}</div>;
}
```

---

## Webhooks — Syncing Users to Supabase/Neon

### Endpoint

```typescript
// app/api/webhooks/stack/route.ts
import { Webhook } from 'svix';
import { db } from '@/lib/db'; // your Prisma/Drizzle client

export async function POST(request: Request) {
  const payload = await request.text();
  const wh = new Webhook(process.env.WEBHOOK_SECRET!);

  const event = wh.verify(payload, {
    'svix-id': request.headers.get('svix-id')!,
    'svix-timestamp': request.headers.get('svix-timestamp')!,
    'svix-signature': request.headers.get('svix-signature')!,
  }) as { type: string; data: any };

  switch (event.type) {
    case 'user.created':
      await db.user.create({
        data: {
          id: event.data.id,
          email: event.data.primary_email,
          name: event.data.display_name,
        },
      });
      break;

    case 'user.updated':
      await db.user.update({
        where: { id: event.data.id },
        data: {
          email: event.data.primary_email,
          name: event.data.display_name,
        },
      });
      break;

    case 'user.deleted':
      // Cascade delete negotiations and outreach attempts
      await db.user.delete({ where: { id: event.data.id } });
      break;
  }

  return new Response('OK', { status: 200 });
}
```

### Dashboard Webhook Config

1. **Dashboard → Webhooks → Add Endpoint**
2. URL: `https://negotia.app/api/webhooks/stack`
3. Events: `user.created`, `user.updated`, `user.deleted`
4. Copy the signing secret → store as `WEBHOOK_SECRET`

---

## Production Checklist

### Domains & Auth

- [ ] **Dashboard → Domain & Handlers** → Add `negotia.app`
- [ ] Disable localhost callback allowance
- [ ] Create your own Google OAuth app → set callback to `https://api.stack-auth.com/api/v1/auth/oauth/callback/google`
- [ ] (If using GitHub) Same for GitHub OAuth → callback `https://api.stack-auth.com/api/v1/auth/oauth/callback/github`
- [ ] **Dashboard → Auth Methods** → Replace shared keys with your custom OAuth credentials

### Email

- [ ] **Dashboard → Emails → Email Server** → Configure custom SMTP (Resend/SendGrid)
- [ ] Customize email templates (verification, password reset, payment receipt)

### Payments

- [ ] **Dashboard → Apps → Payments → Enable**
- [ ] Connect Stripe account (Payments → Settings)
- [ ] Create `"Negotiation Credits"` product line with products & items
- [ ] Disable **Test Mode** before launch
- [ ] Verify a real end-to-end purchase works
- [ ] Phantom wallet integration tested on Solana mainnet

### Security

- [ ] `STACK_SECRET_SERVER_KEY` only in server env (Vercel environment variables)
- [ ] `WEBHOOK_SECRET` only in server env
- [ ] All credit consumption uses `tryDecreaseQuantity()` (atomic, no race conditions)
- [ ] Every protected page calls `useUser({ or: "redirect" })` or `getUser({ or: "redirect" })`
- [ ] API routes verify user before processing
- [ ] Webhook signatures verified via Svix
- [ ] Solana transactions verified on-chain before granting credits

### Deployment

- [ ] Deploy to Vercel
- [ ] Set all env vars in Vercel dashboard
- [ ] **Dashboard → Project Settings → Enable production mode**
- [ ] Test full flow: sign up → buy credits (Phantom + Stripe) → search → negotiate

---

## Full File Map

```
negotia/
├── app/
│   ├── layout.tsx                          ← StackProvider + StackTheme
│   ├── loading.tsx                         ← loading boundary
│   ├── page.tsx                            ← landing / search page (public)
│   ├── handler/
│   │   └── [...stack]/page.tsx             ← Stack auth handler routes
│   ├── sign-in/page.tsx                    ← custom sign-in page
│   ├── sign-up/page.tsx                    ← custom sign-up page
│   ├── onboarding/page.tsx                 ← post-signup onboarding
│   ├── pricing/page.tsx                    ← Phantom + Stripe credit purchase
│   ├── dashboard/page.tsx                  ← negotiation list (protected)
│   ├── negotiation/
│   │   └── [id]/page.tsx                   ← negotiation status & results (protected)
│   └── api/
│       ├── negotiate/route.ts              ← start negotiation (consumes credit)
│       ├── hotels/search/route.ts          ← hotel search proxy
│       ├── payments/
│       │   ├── crypto-intent/route.ts      ← build Solana tx for Phantom
│       │   └── crypto-confirm/route.ts     ← verify tx + grant credits
│       └── webhooks/
│           └── stack/route.ts              ← user lifecycle webhooks
├── components/
│   ├── Navbar.tsx                          ← nav with UserButton
│   ├── PhantomPayment.tsx                  ← Phantom wallet payment
│   └── StripePricing.tsx                   ← Stripe credit purchase
├── stack/
│   ├── server.ts                           ← StackServerApp
│   └── client.ts                           ← StackClientApp
├── lib/
│   └── db.ts                               ← Prisma/Drizzle client
├── middleware.ts                            ← route protection
├── .env.local                              ← secrets (git-ignored)
└── package.json
```

---

## Quick Reference — Negotia-Specific SDK Usage

| Action                         | Code                                                            |
| ------------------------------ | --------------------------------------------------------------- |
| Get current user (client)      | `const user = useUser({ or: "redirect" })`                      |
| Get current user (server)      | `const user = await stackServerApp.getUser({ or: "redirect" })` |
| Read credit balance (reactive) | `const credits = user.useItem("negotiation_credits")`           |
| Read credit balance (async)    | `const credits = await user.getItem("negotiation_credits")`     |
| Consume 1 credit (atomic)      | `await item.tryDecreaseQuantity(1)`                             |
| Grant credits (server)         | `await item.set({ quantity: item.quantity + n })`               |
| Stripe checkout                | `const url = await user.createCheckoutUrl({ productId })`       |
| Get auth token for API calls   | `const { accessToken } = await user.getAuthJson()`              |
| Sign out                       | `await user.signOut()`                                          |
| Store user preferences         | `await user.update({ clientMetadata: { ... } })`                |
| Store sensitive data           | `await user.update({ serverMetadata: { ... } })`                |
