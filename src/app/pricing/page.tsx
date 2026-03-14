'use client';

import { StripePricing } from '@/components/StripePricing';

export default function PricingPage() {
  return (
    <div className='mx-auto max-w-4xl px-6 py-12'>
      <div className='mx-auto max-w-2xl text-center'>
        <p className='text-xs font-semibold uppercase tracking-[0.3em] text-[color:var(--accent-strong)]'>
          Stack checkout
        </p>
        <h1 className='mt-4 text-4xl font-semibold tracking-[-0.05em] text-[color:var(--foreground)]'>
          Buy negotiation credits
        </h1>
        <p className='mt-4 text-lg leading-8 text-[color:var(--muted)]'>
          Choose a plan and continue through Stack&apos;s hosted checkout flow.
          No custom wallet flow, no extra payment setup on this page.
        </p>
      </div>

      <section className='mt-12 rounded-[2rem] border border-[color:var(--surface-border)] bg-[color:var(--surface-strong)]/88 p-6 shadow-[var(--shadow)] sm:p-8'>
        <div className='mb-6'>
          <h2 className='text-2xl font-semibold tracking-[-0.03em] text-[color:var(--foreground)]'>
            Credit plans
          </h2>
          <p className='mt-2 text-sm text-[color:var(--muted)]'>
            Each credit lets Negotia negotiate with one hotel on your behalf.
          </p>
        </div>
        <StripePricing />
      </section>
    </div>
  );
}
