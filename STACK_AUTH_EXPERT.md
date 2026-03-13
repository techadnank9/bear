# Stack Auth Expert — Authentication, Dashboard & Payments Integration Guide

> **Authoritative reference for integrating [Stack Auth](https://docs.stack-auth.com) authentication, the [Stack Dashboard](https://app.stack-auth.com), and [Stripe-powered payments](https://docs.stack-auth.com/docs/apps/payments) with optional [Phantom wallet](https://tryphantom.io/?ref=stack-auth) support.**

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Project Setup](#project-setup)
4. [Authentication Integration](#authentication-integration)
5. [Dashboard Configuration](#dashboard-configuration)
6. [Payments Integration (Stripe)](#payments-integration-stripe)
7. [Phantom Wallet Integration](#phantom-wallet-integration)
8. [Teams & Organizations](#teams--organizations)
9. [Backend Integration & API Security](#backend-integration--api-security)
10. [Webhooks](#webhooks)
11. [Production Checklist](#production-checklist)
12. [SDK Quick Reference](#sdk-quick-reference)
13. [Common Patterns & Recipes](#common-patterns--recipes)
14. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│                        Your Application                      │
│                                                              │
│  ┌──────────┐   ┌──────────────┐   ┌───────────────────┐    │
│  │  Next.js  │   │  React/Vite  │   │  Node/Express/Py  │    │
│  │  Frontend │   │   Frontend   │   │     Backend       │    │
│  └─────┬─────┘   └──────┬───────┘   └────────┬──────────┘    │
│        │                │                     │              │
│        └────────────────┼─────────────────────┘              │
│                         │                                    │
└─────────────────────────┼────────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          │               │               │
    ┌─────▼─────┐  ┌──────▼──────┐ ┌──────▼──────┐
    │ Stack Auth │  │  Stack Auth  │ │   Stripe    │
    │    API     │  │  Dashboard   │ │  Checkout   │
    │ (Auth/JWT) │  │ (app.stack-  │ │  (Payments) │
    │            │  │  auth.com)   │ │             │
    └────────────┘  └─────────────┘ └─────────────┘
                                          │
                                   ┌──────▼──────┐
                                   │   Phantom   │
                                   │   Wallet    │
                                   │ (optional)  │
                                   └─────────────┘
```

**Key services:**

| Service    | URL                   | Purpose                                   |
| ---------- | --------------------- | ----------------------------------------- |
| Docs       | `docs.stack-auth.com` | Full documentation                        |
| Dashboard  | `app.stack-auth.com`  | Project management, analytics, user admin |
| MCP Server | `mcp.stack-auth.com`  | AI/IDE integration tooling                |
| Phantom    | `tryphantom.io`       | Crypto wallet payments (Solana)           |

---

## Prerequisites

- **Next.js** (App Router) / **React** (Vite) / **Node.js** (Express) / **Python** (Django/FastAPI/Flask)
- Node.js ≥ 18
- A Stack Auth account at [app.stack-auth.com](https://app.stack-auth.com)
- A Stripe account (for payments)
- _(Optional)_ Phantom wallet browser extension for Web3 payments

---

## Project Setup

### Option A — Setup Wizard (Recommended for JS/TS)

```bash
npx @stackframe/stack-cli@latest init
```

The wizard scaffolds:

- **Next.js**: `app/handler/[...stack]/page.tsx`, updated `layout.tsx`, `app/loading.tsx`, `stack/server.ts`, `stack/client.ts`
- **React**: `stack/client.ts` + provider wrappers
- **Express**: `stack/server.ts`

### Option B — Manual Installation

```bash
# Next.js / React
npm install @stackframe/stack

# Node.js / Express
npm install @stackframe/stack
```

### Environment Variables

Create `.env.local` (Next.js) or `.env` with your keys from the dashboard:

```env
NEXT_PUBLIC_STACK_PROJECT_ID=your-project-id
NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=your-publishable-key
STACK_SECRET_SERVER_KEY=your-secret-server-key
```

> **Security:** Never expose `STACK_SECRET_SERVER_KEY` to the client. Only `NEXT_PUBLIC_*` prefixed keys are safe for the browser.

### Stack App Configuration

**`stack/server.ts`** (server-side):

```typescript
import { StackServerApp } from '@stackframe/stack';

export const stackServerApp = new StackServerApp({
  tokenStore: 'nextjs-cookie',
});
```

**`stack/client.ts`** (client-side):

```typescript
import { StackClientApp } from '@stackframe/stack';

export const stackClientApp = new StackClientApp({
  tokenStore: 'nextjs-cookie',
});
```

### App Providers (Next.js `layout.tsx`)

```tsx
import { StackProvider, StackTheme } from '@stackframe/stack';
import { stackClientApp } from '@/stack/client';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body>
        <StackProvider app={stackClientApp}>
          <StackTheme>{children}</StackTheme>
        </StackProvider>
      </body>
    </html>
  );
}
```

### Handler Pages (Next.js)

```tsx
// app/handler/[...stack]/page.tsx
import { StackHandler } from '@stackframe/stack';
import { stackServerApp } from '@/stack/server';

export default function Handler(props: any) {
  return <StackHandler fullPage app={stackServerApp} {...props} />;
}
```

### Loading Boundary (Next.js)

```tsx
// app/loading.tsx
export default function Loading() {
  return null; // or a spinner
}
```

---

## Authentication Integration

### Pre-built Components

Stack Auth ships ready-to-use React components:

| Component                  | Purpose                           |
| -------------------------- | --------------------------------- |
| `<SignIn />`               | Full sign-in page (email + OAuth) |
| `<SignUp />`               | Full sign-up page                 |
| `<UserButton />`           | Avatar dropdown with sign-out     |
| `<AccountSettings />`      | Profile management page           |
| `<OAuthButtonGroup />`     | Social login buttons              |
| `<OAuthButton />`          | Single OAuth provider button      |
| `<CredentialSignIn />`     | Email/password sign-in only       |
| `<CredentialSignUp />`     | Email/password sign-up only       |
| `<MagicLinkSignIn />`      | Magic link sign-in                |
| `<ForgotPassword />`       | Password reset request            |
| `<PasswordReset />`        | Password reset form               |
| `<SelectedTeamSwitcher />` | Multi-team switcher               |
| `<StackHandler />`         | Auto-routes for all auth pages    |
| `<StackProvider />`        | Context provider (wraps app)      |
| `<StackTheme />`           | Theme provider                    |

### Using `useUser()` (Client Components)

```tsx
'use client';
import { useUser } from '@stackframe/stack';

export default function Dashboard() {
  const user = useUser({ or: 'redirect' }); // redirects to sign-in if not authenticated

  return (
    <div>
      <h1>Welcome, {user.displayName ?? 'User'}</h1>
      <p>Email: {user.primaryEmail}</p>
      <button onClick={() => user.signOut()}>Sign Out</button>
    </div>
  );
}
```

### Using `getUser()` (Server Components)

```tsx
import { stackServerApp } from '@/stack/server';

export default async function ServerDashboard() {
  const user = await stackServerApp.getUser({ or: 'redirect' });

  return <h1>Welcome, {user.displayName}</h1>;
}
```

> `useUser()` is a hook — it re-renders on user changes (e.g. sign-out). `getUser()` fetches once on page load. You can also call `useStackApp().getUser()` on the client in non-component contexts.

### Protecting Routes

**Client Component:**

```tsx
'use client';
import { useUser } from '@stackframe/stack';

export default function ProtectedPage() {
  useUser({ or: 'redirect' });
  return <h1>You can only see this if you are logged in</h1>;
}
```

**Server Component:**

```tsx
import { stackServerApp } from '@/stack/server';

export default async function ProtectedPage() {
  await stackServerApp.getUser({ or: 'redirect' });
  return <h1>You can only see this if you are logged in</h1>;
}
```

**Middleware** (`middleware.ts`):

```typescript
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
  // Don't protect root or /handler paths
  matcher: '/protected/:path*',
};
```

> **Security note:** Every component/page containing sensitive data should protect itself — don't rely solely on a parent layout. Server Components guarantee HTML is not sent if protected and the user isn't logged in, but child components may still be sent separately by Next.js.

### Updating User Data

```tsx
'use client';
import { useUser } from '@stackframe/stack';

export default function UpdateName() {
  const user = useUser({ or: 'redirect' });
  return (
    <button
      onClick={async () => await user.update({ displayName: 'New Name' })}
    >
      Change Name
    </button>
  );
}
```

Custom metadata fields:

- `clientMetadata` — read/write from client and server
- `serverMetadata` — read/write from server only
- `clientReadOnlyMetadata` — read from client, write from server only

### Signing Out

```tsx
// Option 1: Programmatic
await user.signOut();

// Option 2: Link redirect
<a href='/handler/sign-out'>Sign Out</a>;
```

### OAuth Providers

Supported out of the box: **Google, GitHub, Facebook, Microsoft, Apple, Discord, GitLab, LinkedIn, Spotify, Twitch, Bitbucket, X (Twitter)**

Configure in Dashboard → **Auth Methods** → enable desired providers.

### Two-Factor Authentication (2FA)

Enable in Dashboard → **Auth Methods** → **Two-Factor Authentication**. Stack handles the TOTP flow automatically.

### Passkeys (WebAuthn)

Enable in Dashboard → **Auth Methods** → **Passkey**.

---

## Dashboard Configuration

Access your project dashboard at [app.stack-auth.com](https://app.stack-auth.com).

### Key Dashboard Sections

| Section               | What You Configure                                          |
| --------------------- | ----------------------------------------------------------- |
| **Project Settings**  | Project name, production mode toggle                        |
| **Auth Methods**      | OAuth providers, credential auth, 2FA, passkeys, magic link |
| **Domain & Handlers** | Production domains, callback URLs                           |
| **Users**             | Browse/edit/delete users, metadata                          |
| **Teams**             | Team management, creation rules                             |
| **Permissions**       | RBAC definitions (project & team scopes)                    |
| **API Keys**          | Publishable & secret key management                         |
| **Emails**            | Templates, SMTP server config                               |
| **Webhooks**          | Event subscriptions & endpoint management                   |
| **Analytics**         | Events, session replays, SQL queries                        |
| **Payments**          | Stripe connection, products, items, transactions            |

### Creating API Keys

1. Dashboard → **API Keys** → **Create New**
2. Copy **Project ID**, **Publishable Client Key**, and **Secret Server Key**
3. Store the secret key only in server environment variables

### Custom Email Server

1. Dashboard → **Emails** → **Email Server** → **Edit**
2. Switch from **Shared** to **Custom SMTP server**
3. Enter your SMTP host, port, credentials
4. Save and send a test email

---

## Payments Integration (Stripe)

Stack Auth has a built-in Payments app powered by Stripe. No extra packages needed.

### Setup Flow

1. Dashboard → **Apps** → **Payments** → **Enable**
2. **Payments → Settings** → Connect your Stripe account (Stripe Connect onboarding)
3. **Payments → Product Lines** → Create product lines (mutually exclusive tiers)
4. **Payments → Products & Items** → Create products with pricing and attached items
5. Enable **Test Mode** in Settings while developing
6. Integrate checkout in your app code

> **Note:** Payments is currently available for US-based businesses. International support is coming.

### Core Concepts

```
Product Line (e.g., "Pricing Tier")
  ├── Product: "Free"       → Items: 100 API calls/month
  ├── Product: "Pro"        → Items: 10,000 API calls/month, 50 credits
  └── Product: "Enterprise" → Items: Unlimited API calls, 500 credits
```

- **Product** — A purchasable offer (one-time or subscription)
- **Product Line** — Mutually exclusive group; customer can only have one active product per line
- **Item** — Quantifiable entitlement (credits, seats, API calls, storage, etc.)
- **Customer** — The buyer: can be a `User`, `Team`, or `Custom` entity
- **Transaction** — A successful or failed billing event recorded in the dashboard

### Payment Flow

```
User clicks "Upgrade"
    │
    ▼
createCheckoutUrl({ productId })
    │
    ▼
Redirect to Stripe Checkout
    │
    ▼
User completes payment
    │
    ▼
Stripe webhook → Stack Auth
    │
    ▼
Stack updates product ownership & item balances
    │
    ▼
User returns to app → useItem() reflects new balance
```

### Creating a Checkout URL

```tsx
'use client';
import { useUser } from '@stackframe/stack';

export default function PricingPage() {
  const user = useUser({ or: 'redirect' });

  const handleUpgrade = async () => {
    const checkoutUrl = await user.createCheckoutUrl({
      productId: 'prod_premium_monthly',
    });
    window.location.href = checkoutUrl;
  };

  return <button onClick={handleUpgrade}>Upgrade to Premium</button>;
}
```

### Team Checkout

```typescript
const team = user.useTeam('team_123');

const purchaseForTeam = async () => {
  const checkoutUrl = await team.createCheckoutUrl({
    productId: 'prod_team_seats',
  });
  window.location.href = checkoutUrl;
};
```

### Reading Item Balances — React Hook (Real-time)

```tsx
'use client';
import { useUser } from '@stackframe/stack';

function CreditsDisplay() {
  const user = useUser({ or: 'redirect' });
  const credits = user.useItem('credits');

  return (
    <div>
      <h3>Available Credits</h3>
      <span>{credits.nonNegativeQuantity}</span>
    </div>
  );
}
```

### Reading Item Balances — Async

```typescript
const credits = await user.getItem('credits');
console.log(`Balance: ${credits.quantity}`);
console.log(`Usable: ${credits.nonNegativeQuantity}`);
```

### Consuming Credits (Server-Side — Atomic)

```typescript
const serverUser = await stackServerApp.getUser();
const item = await serverUser.getItem('credits');

const success = await item.tryDecreaseQuantity(10);
if (!success) {
  throw new Error('Insufficient credits');
}
```

> **Important:** Always use `tryDecreaseQuantity()` instead of checking balance then decrementing. This is atomic and prevents double-spending race conditions.

### Listing Owned Products

```typescript
const products = await user.listProducts();
products.forEach((p) => {
  console.log(`${p.id}: ${p.displayName}`);
});
```

### Granting Products (Server-Side Only)

```typescript
const serverUser = await stackServerApp.getUser(userId);
await serverUser.grantProduct({ productId: 'prod_free_trial' });
```

### Dashboard Payment Management

| Section                         | Purpose                                                      |
| ------------------------------- | ------------------------------------------------------------ |
| **Payments → Product Lines**    | Group products into mutually exclusive tiers                 |
| **Payments → Products & Items** | Create products, set pricing, attach item entitlements       |
| **Payments → Customers**        | View/edit customer item balances, manually grant products    |
| **Payments → Transactions**     | Filter by type/customer, view details, issue refunds         |
| **Payments → Payouts**          | View payout information                                      |
| **Payments → Settings**         | Toggle test mode, configure payment methods, block purchases |

### Payment Emails

Sent automatically:

- **Payment Receipt** — On success: product details, amount, receipt link
- **Payment Failed** — On failure: product name, amount, failure reason

Customize templates in Dashboard → **Emails → Templates**.

### Customer Types

- **Users** — Individual user accounts
- **Teams** — Team or organization accounts
- **Custom Customers** — External entities identified by a custom ID

### Test Mode

1. Enable in **Payments → Settings**
2. All purchases are free (no real charges)
3. Stripe test cards (when in live mode with test credentials):
   - **Success**: `4242 4242 4242 4242`
   - **Decline**: `4000 0000 0000 0002`
   - **Insufficient**: `4000 0000 0000 9995`

### Pricing

Stack Auth charges **no additional fees** for the Payments app. You only pay Stripe's standard processing fees and any applicable Stripe Connect fees.

---

## Phantom Wallet Integration

[Phantom](https://tryphantom.io/?ref=stack-auth) is a popular Solana/multi-chain crypto wallet. Combine it with Stack Auth for Web3 payment flows alongside traditional Stripe billing.

### Architecture

```
User (authenticated via Stack Auth)
    │
    ├── Traditional payments → Stripe (built-in)
    │
    └── Crypto payments → Phantom Wallet (Solana/SPL)
         │
         └── Record transaction → Stack Auth serverMetadata / webhook
```

### Integration Pattern

1. **Authenticate** user with Stack Auth (standard flow)
2. **Connect Phantom** wallet on the client side
3. **Execute** Solana transaction via Phantom
4. **Record** the transaction on your backend, linked to the Stack Auth user
5. **Grant** items/products via server-side SDK after confirming the on-chain transaction

### Client-Side: Connect Phantom

```tsx
'use client';
import { useUser } from '@stackframe/stack';
import { useState } from 'react';

export function PhantomPayment({ productCredits }: { productCredits: number }) {
  const user = useUser({ or: 'redirect' });
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  const connectPhantom = async () => {
    if (typeof window === 'undefined') return;
    const provider = (window as any).phantom?.solana;
    if (!provider?.isPhantom) {
      window.open('https://phantom.app/', '_blank');
      return;
    }
    const response = await provider.connect();
    setWalletAddress(response.publicKey.toString());
  };

  const handleCryptoPayment = async () => {
    if (!walletAddress) return;
    const provider = (window as any).phantom?.solana;

    // 1. Get payment details from your backend
    const res = await fetch('/api/payments/crypto-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-stack-access-token': (await user.getAuthJson()).accessToken,
      },
      body: JSON.stringify({ credits: productCredits }),
    });
    const { transaction: serializedTx } = await res.json();

    // 2. Sign and send transaction via Phantom
    const { signature } = await provider
      .signAndSendTransaction
      /* deserialized transaction */
      ();

    // 3. Confirm on backend → grant credits
    await fetch('/api/payments/crypto-confirm', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-stack-access-token': (await user.getAuthJson()).accessToken,
      },
      body: JSON.stringify({ signature, credits: productCredits }),
    });
  };

  return (
    <div>
      {!walletAddress ? (
        <button onClick={connectPhantom}>Connect Phantom Wallet</button>
      ) : (
        <div>
          <p>Wallet: {walletAddress.slice(0, 8)}...</p>
          <button onClick={handleCryptoPayment}>
            Pay with Solana ({productCredits} credits)
          </button>
        </div>
      )}
    </div>
  );
}
```

### Server-Side: Confirm & Grant

```typescript
// app/api/payments/crypto-confirm/route.ts
import { stackServerApp } from '@/stack/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const user = await stackServerApp.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { signature, credits } = await request.json();

  // Verify the Solana transaction on-chain
  // (use @solana/web3.js to confirm the signature)
  const confirmed = await verifySolanaTransaction(signature);
  if (!confirmed) {
    return NextResponse.json(
      { error: 'Transaction not confirmed' },
      { status: 400 },
    );
  }

  // Grant credits via Stack Auth
  const item = await user.getItem('credits');
  await item.set({ quantity: item.quantity + credits });

  // Optionally store the tx hash in user metadata
  await user.update({
    serverMetadata: {
      ...user.serverMetadata,
      lastCryptoTx: signature,
    },
  });

  return NextResponse.json({
    success: true,
    newBalance: item.quantity + credits,
  });
}
```

### Hybrid Payment Page (Stripe + Phantom)

```tsx
'use client';
import { useUser } from '@stackframe/stack';
import { PhantomPayment } from './PhantomPayment';

export default function PricingPage() {
  const user = useUser({ or: 'redirect' });

  const handleStripeCheckout = async (productId: string) => {
    const url = await user.createCheckoutUrl({ productId });
    window.location.href = url;
  };

  return (
    <div>
      <h2>Choose your payment method</h2>

      <section>
        <h3>Pay with Card (Stripe)</h3>
        <button onClick={() => handleStripeCheckout('prod_100_credits')}>
          Buy 100 Credits — $9.99
        </button>
        <button onClick={() => handleStripeCheckout('prod_pro_monthly')}>
          Pro Plan — $29/mo
        </button>
      </section>

      <section>
        <h3>Pay with Crypto (Phantom)</h3>
        <PhantomPayment productCredits={100} />
      </section>
    </div>
  );
}
```

---

## Teams & Organizations

### Enable Teams

Dashboard → **Teams** → Enable team creation.

### Creating Teams

```tsx
// Client-side (requires "client side team creation" enabled in dashboard)
const team = await user.createTeam({ displayName: 'Acme Corp' });

// Server-side (no restrictions)
const team = await stackServerApp.createTeam({ displayName: 'Acme Corp' });
```

### Retrieving Teams

```tsx
// Client Component
const user = useUser({ or: 'redirect' });
const allTeams = user.useTeams();
const someTeam = user.useTeam('some-team-id'); // null if not a member

// Server Component
const user = await stackServerApp.getUser({ or: 'redirect' });
const allTeams = await user.listTeams();
const someTeam = await user.getTeam('some-team-id');
```

### Team Permissions (RBAC)

Built-in permissions: `$read_members`, `$invite_members`, `$remove_members`, `$update_team`, `$delete_team`

```tsx
const hasPermission = user.usePermission(team, '$invite_members');
if (hasPermission) {
  await team.inviteUser('colleague@example.com');
}
```

### Team Operations

```typescript
// Update team
await team.update({ displayName: 'New Name' }); // requires $update_team

// Invite a user (sends email)
await team.inviteUser('user@example.com'); // requires $invite_members

// Add user directly (server-side only, no email)
await team.addUser(userId);

// Remove a user
await team.removeUser(userId); // requires $remove_members

// Leave a team (no permission required)
await user.leaveTeam(team);

// Delete team
await team.delete(); // requires $delete_team
```

### Team Metadata

```typescript
await team.update({
  clientMetadata: { plan: 'enterprise', seats: 50 },
  serverMetadata: { stripeSubscriptionId: 'sub_xxx' },
});
```

### Team Profiles

Users can have a different profile per team (display name, avatar). Falls back to personal profile if empty.

```tsx
// Client
const teamProfile = user.useTeamProfile(team);

// Server
const teamProfile = await user.getTeamProfile(team);
```

### Team Payments

Teams are also `Customer` objects — they can create checkouts and own items:

```typescript
const team = user.useTeam('team_123');
const apiQuota = team.useItem('api_calls');
// apiQuota.nonNegativeQuantity → remaining calls
```

---

## Backend Integration & API Security

### Sending Authenticated Requests

```typescript
// Client → your server
const { accessToken } = await user.getAuthJson();
const response = await fetch('/api/protected-endpoint', {
  headers: { 'x-stack-access-token': accessToken },
});
```

### Verifying on Server — JWT (Fast, Local)

**Node.js:**

```typescript
import * as jose from 'jose';

// Cache this — refresh at low frequency
const jwks = jose.createRemoteJWKSet(
  new URL(
    'https://api.stack-auth.com/api/v1/projects/<your-project-id>/.well-known/jwks.json',
  ),
);

export async function verifyToken(accessToken: string) {
  try {
    const { payload } = await jose.jwtVerify(accessToken, jwks);
    return payload.sub; // user ID
  } catch {
    return null; // invalid
  }
}
```

**Python:**

```python
import jwt
from jwt import PyJWKClient

jwks_client = PyJWKClient(
    "https://api.stack-auth.com/api/v1/projects/<your-project-id>/.well-known/jwks.json"
)

def verify_token(access_token: str) -> str | None:
    try:
        signing_key = jwks_client.get_signing_key_from_jwt(access_token)
        payload = jwt.decode(
            access_token,
            signing_key.key,
            algorithms=["ES256"],
            audience="<your-project-id>",
        )
        return payload["sub"]  # user ID
    except Exception:
        return None
```

### Verifying on Server — REST API (Full User Object)

**Node.js:**

```typescript
const response = await fetch('https://api.stack-auth.com/api/v1/users/me', {
  headers: {
    'x-stack-access-type': 'server',
    'x-stack-project-id': 'your-project-id',
    'x-stack-secret-server-key': 'your-secret-key',
    'x-stack-access-token': accessToken, // from client
  },
});

if (response.status === 200) {
  const user = await response.json(); // full user profile
}
```

**Python:**

```python
import requests

response = requests.get(
    "https://api.stack-auth.com/api/v1/users/me",
    headers={
        "x-stack-access-type": "server",
        "x-stack-project-id": "your-project-id",
        "x-stack-secret-server-key": "your-secret-key",
        "x-stack-access-token": access_token,
    },
)

if response.status_code == 200:
    user = response.json()
```

---

## Webhooks

### Setup

Dashboard → **Webhooks** → Add endpoint URL.

### Available Events

| Event                     | Trigger                |
| ------------------------- | ---------------------- |
| `user.created`            | New user signs up      |
| `user.updated`            | User profile changes   |
| `user.deleted`            | User account deleted   |
| `team.created`            | New team created       |
| `team.updated`            | Team info changes      |
| `team.deleted`            | Team deleted           |
| `team_membership.created` | User added to team     |
| `team_membership.deleted` | User removed from team |
| `team_permission.created` | Permission granted     |
| `team_permission.deleted` | Permission revoked     |

### Payload Shape

```json
{
  "type": "user.created",
  "data": {
    "id": "2209422a-eef7-4668-967d-be79409972c5",
    "display_name": "John Doe",
    "primary_email": "john@example.com"
  }
}
```

### Verifying Webhook Signatures

Stack signs payloads via [Svix](https://docs.svix.com/receiving/verifying-payloads/how). Get the secret from the endpoint details on the dashboard.

```typescript
import { Webhook } from 'svix';

export async function POST(request: Request) {
  const payload = await request.text();
  const headers = {
    'svix-id': request.headers.get('svix-id')!,
    'svix-timestamp': request.headers.get('svix-timestamp')!,
    'svix-signature': request.headers.get('svix-signature')!,
  };

  const wh = new Webhook(process.env.WEBHOOK_SECRET!);
  const event = wh.verify(payload, headers) as { type: string; data: any };

  switch (event.type) {
    case 'user.created':
      // Provision resources for new user
      break;
    case 'user.deleted':
      // Clean up user data
      break;
  }

  return new Response('OK', { status: 200 });
}
```

### Testing Locally

Use [Svix Playground](https://www.svix.com/play/) or [Webhook.site](https://webhook.site/) to test or relay webhooks to localhost.

---

## Production Checklist

Before going live, complete every item:

### 1. Domains

- [ ] Dashboard → **Domain & Handlers** → Add your production domain(s)
- [ ] Disable **"Allow all localhost callbacks for development"**

### 2. OAuth Providers

- [ ] Create your own OAuth apps on each provider (Google, GitHub, etc.)
- [ ] Set callback URLs: `https://api.stack-auth.com/api/v1/auth/oauth/callback/{provider}`

  | Provider    | Callback URL                                                      |
  | ----------- | ----------------------------------------------------------------- |
  | Google      | `https://api.stack-auth.com/api/v1/auth/oauth/callback/google`    |
  | GitHub      | `https://api.stack-auth.com/api/v1/auth/oauth/callback/github`    |
  | Facebook    | `https://api.stack-auth.com/api/v1/auth/oauth/callback/facebook`  |
  | Microsoft   | `https://api.stack-auth.com/api/v1/auth/oauth/callback/microsoft` |
  | Spotify     | `https://api.stack-auth.com/api/v1/auth/oauth/callback/spotify`   |
  | GitLab      | `https://api.stack-auth.com/api/v1/auth/oauth/callback/gitlab`    |
  | Bitbucket   | `https://api.stack-auth.com/api/v1/auth/oauth/callback/bitbucket` |
  | LinkedIn    | `https://api.stack-auth.com/api/v1/auth/oauth/callback/linkedin`  |
  | X (Twitter) | `https://api.stack-auth.com/api/v1/auth/oauth/callback/x`         |

- [ ] Dashboard → **Auth Methods** → Switch from shared keys to your custom client ID + secret

### 3. Email Server

- [ ] Configure custom SMTP server in Dashboard → **Emails** → **Email Server**
- [ ] Emails will come from your domain instead of Stack's shared domain

### 4. Payments

- [ ] Disable **Test Mode** in Payments → Settings
- [ ] Verify Stripe account is fully onboarded
- [ ] Test a real purchase end-to-end

### 5. Security

- [ ] `STACK_SECRET_SERVER_KEY` is only in server-side env (never exposed to client)
- [ ] Webhook signatures are verified using Svix
- [ ] Server-side credit consumption uses `tryDecreaseQuantity()` (atomic)
- [ ] Sensitive pages each protect themselves (don't rely solely on layouts)

### 6. Enable Production Mode

- [ ] Dashboard → **Project Settings** → Enable production mode

---

## SDK Quick Reference

### Hooks (Client Components)

| Hook                             | Returns               | Purpose                         |
| -------------------------------- | --------------------- | ------------------------------- |
| `useUser()`                      | `CurrentUser \| null` | Get current user                |
| `useUser({ or: "redirect" })`    | `CurrentUser`         | Get user or redirect to sign-in |
| `useStackApp()`                  | `StackClientApp`      | Access Stack client instance    |
| `user.useTeams()`                | `Team[]`              | List user's teams               |
| `user.useTeam(id)`               | `Team \| null`        | Get specific team               |
| `user.useItem(itemId)`           | `Item`                | Real-time item balance          |
| `user.usePermission(team, perm)` | `boolean`             | Check team permission           |
| `user.useTeamProfile(team)`      | `TeamProfile`         | Get team-specific profile       |

### Server Methods

| Method                                       | Returns              | Purpose                      |
| -------------------------------------------- | -------------------- | ---------------------------- |
| `stackServerApp.getUser()`                   | `ServerUser \| null` | Get current user (server)    |
| `stackServerApp.getUser({ or: "redirect" })` | `ServerUser`         | Get user or redirect         |
| `stackServerApp.createTeam(opts)`            | `ServerTeam`         | Create team                  |
| `user.listTeams()`                           | `Team[]`             | List user's teams            |
| `user.getTeam(id)`                           | `Team \| null`       | Get specific team            |
| `user.getItem(itemId)`                       | `Item`               | Get item balance             |
| `user.createCheckoutUrl(opts)`               | `string`             | Stripe checkout URL          |
| `user.listProducts()`                        | `Product[]`          | List owned products          |
| `user.grantProduct(opts)`                    | `void`               | Grant product (server only)  |
| `item.tryDecreaseQuantity(n)`                | `boolean`            | Atomic credit consumption    |
| `user.getAuthJson()`                         | `{ accessToken }`    | Get auth token for API calls |

### Types

| Type                                      | Description                                         |
| ----------------------------------------- | --------------------------------------------------- |
| `CurrentUser`                             | Client-side authenticated user (extends `Customer`) |
| `ServerUser` / `CurrentServerUser`        | Server-side user with admin capabilities            |
| `Team`                                    | Team object (extends `Customer`)                    |
| `ServerTeam`                              | Server-side team with admin capabilities            |
| `Customer`                                | Shared payment interface (users & teams)            |
| `Item`                                    | Quantifiable entitlement (credits, seats, etc.)     |
| `ServerItem`                              | Server-side item with mutation methods              |
| `TeamUser` / `ServerTeamUser`             | User within a team context                          |
| `TeamProfile` / `ServerTeamProfile`       | Team-specific user profile                          |
| `TeamPermission` / `ServerTeamPermission` | Permission within a team                            |
| `ContactChannel` / `ServerContactChannel` | User email/phone contact                            |
| `ConnectedAccount`                        | OAuth-linked external account                       |
| `Project`                                 | Stack Auth project configuration                    |
| `ApiKey`                                  | API key metadata                                    |

---

## Common Patterns & Recipes

### Paywall Gate

```tsx
'use client';
import { useUser } from '@stackframe/stack';

function PremiumContent({ children }: { children: React.ReactNode }) {
  const user = useUser({ or: 'redirect' });
  const credits = user.useItem('premium_access');

  if (credits.nonNegativeQuantity <= 0) {
    return (
      <div>
        <p>This content requires a premium subscription.</p>
        <button
          onClick={async () => {
            const url = await user.createCheckoutUrl({
              productId: 'prod_premium',
            });
            window.location.href = url;
          }}
        >
          Upgrade Now
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
```

### User Onboarding + Payment

```tsx
'use client';
import { useUser } from '@stackframe/stack';

export default function OnboardingPage() {
  const user = useUser({ or: 'redirect' });

  const isOnboarded = user.clientMetadata?.onboarded === true;

  const completeOnboarding = async () => {
    await user.update({
      clientMetadata: { ...user.clientMetadata, onboarded: true },
    });
    window.location.href = '/pricing';
  };

  if (isOnboarded) return <p>You're all set!</p>;

  return (
    <div>
      <h1>Welcome! Let's get you started.</h1>
      <button onClick={completeOnboarding}>Complete Setup</button>
    </div>
  );
}
```

### API Route with Credit Check

```typescript
// app/api/generate/route.ts
import { stackServerApp } from '@/stack/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const user = await stackServerApp.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const item = await user.getItem('api_credits');
  const success = await item.tryDecreaseQuantity(1);
  if (!success) {
    return NextResponse.json(
      { error: 'Insufficient credits' },
      { status: 402 },
    );
  }

  // Perform the expensive operation
  const result = await doExpensiveWork(request);

  return NextResponse.json({ result });
}
```

### Custom Profile Page

```tsx
'use client';
import { useUser, useStackApp, UserButton } from '@stackframe/stack';

export default function ProfilePage() {
  const user = useUser();
  const app = useStackApp();

  return (
    <div>
      {user ? (
        <div>
          <UserButton />
          <p>Welcome, {user.displayName ?? 'unnamed user'}</p>
          <p>Your e-mail: {user.primaryEmail}</p>
          <button onClick={() => user.signOut()}>Sign Out</button>
        </div>
      ) : (
        <div>
          <p>You are not logged in</p>
          <button onClick={() => app.redirectToSignIn()}>Sign in</button>
          <button onClick={() => app.redirectToSignUp()}>Sign up</button>
        </div>
      )}
    </div>
  );
}
```

### Sync Users to Your Database via Webhook

```typescript
// app/api/webhooks/stack/route.ts
import { Webhook } from 'svix';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  const payload = await request.text();
  const wh = new Webhook(process.env.WEBHOOK_SECRET!);

  const event = wh.verify(payload, {
    'svix-id': request.headers.get('svix-id')!,
    'svix-timestamp': request.headers.get('svix-timestamp')!,
    'svix-signature': request.headers.get('svix-signature')!,
  }) as { type: string; data: any };

  if (event.type === 'user.created') {
    await db.user.create({
      data: {
        stackId: event.data.id,
        email: event.data.primary_email,
        name: event.data.display_name,
      },
    });
  }

  if (event.type === 'user.deleted') {
    await db.user.delete({ where: { stackId: event.data.id } });
  }

  return new Response('OK');
}
```

### Team Quota Monitoring

```tsx
'use client';
import { useUser } from '@stackframe/stack';

function TeamQuotaStatus({ teamId }: { teamId: string }) {
  const user = useUser({ or: 'redirect' });
  const team = user.useTeam(teamId);
  const apiCalls = team?.useItem('api_calls');

  if (!team || !apiCalls) return null;

  const usagePercentage = (apiCalls.quantity / 10000) * 100;

  return (
    <div>
      <div
        style={{
          width: `${Math.min(usagePercentage, 100)}%`,
          height: 8,
          background: 'green',
        }}
      />
      <p>{apiCalls.quantity.toLocaleString()} / 10,000 API calls used</p>
    </div>
  );
}
```

---

## Troubleshooting

| Issue                                      | Solution                                                                |
| ------------------------------------------ | ----------------------------------------------------------------------- |
| `useUser()` returns `null` unexpectedly    | Ensure `<StackProvider>` wraps your component tree in `layout.tsx`      |
| OAuth shows "Stack Development"            | Configure your own OAuth keys (Dashboard → Auth Methods)                |
| Payments 404 or unavailable                | Enable Payments app in Dashboard → Apps first                           |
| Webhook signature verification fails       | Use the secret from the specific endpoint in Dashboard → Webhooks       |
| `tryDecreaseQuantity` always returns false | Check item ID matches exactly what's configured in Products & Items     |
| Token expired errors                       | Stack handles refresh automatically — ensure `tokenStore` is configured |
| Phantom not detected                       | Check `window.phantom?.solana?.isPhantom` — prompt install if missing   |
| CORS errors on API calls                   | Use Stack's proxy or ensure your server returns correct CORS headers    |
| Pages router not working                   | Stack Auth only supports the Next.js App Router                         |
| Server component can't use `useUser()`     | Use `stackServerApp.getUser()` in Server Components instead             |

---

## Resources

| Resource                | URL                                                                          |
| ----------------------- | ---------------------------------------------------------------------------- |
| **Documentation**       | [docs.stack-auth.com](https://docs.stack-auth.com)                           |
| **Dashboard**           | [app.stack-auth.com](https://app.stack-auth.com)                             |
| **MCP Server**          | [mcp.stack-auth.com](https://mcp.stack-auth.com)                             |
| **Phantom Wallet**      | [tryphantom.io](https://tryphantom.io/?ref=stack-auth)                       |
| **REST API Reference**  | [docs.stack-auth.com/api/overview](https://docs.stack-auth.com/api/overview) |
| **Discord Community**   | [discord.stack-auth.com](https://discord.stack-auth.com)                     |
| **Stripe Testing Docs** | [stripe.com/docs/testing](https://stripe.com/docs/testing)                   |
