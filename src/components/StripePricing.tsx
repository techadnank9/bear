'use client';

import { useUser } from '@stackframe/stack';

const STRIPE_PRODUCTS = [
  { id: 'one-negotiation', label: '1 Negotiation', price: '$1.99' },
];

export function StripePricing() {
  const user = useUser({ or: 'redirect' });

  const handleCheckout = async (productId: string) => {
    if (!productId) {
      return;
    }
    const returnUrl =
      typeof window === 'undefined'
        ? '/pricing'
        : `${window.location.origin}/pricing?purchase=success`;
    const url = await user.createCheckoutUrl({ productId, returnUrl });
    window.location.assign(url);
  };

  return (
    <div className='grid gap-4'>
      {STRIPE_PRODUCTS.map((p) => (
        <button
          key={p.id}
          onClick={() => handleCheckout(p.id)}
          className='flex flex-col items-start rounded-[1.6rem] border border-[color:var(--surface-border)] bg-white/80 p-6 text-left shadow-sm transition hover:border-[color:var(--accent)] hover:bg-white'
        >
          <span className='text-2xl font-semibold text-[color:var(--foreground)]'>
            {p.label}
          </span>
          <span className='mt-2 text-lg text-[color:var(--muted)]'>
            {p.price}
          </span>
          <span className='mt-5 inline-flex rounded-full bg-[linear-gradient(135deg,#c49a63_0%,#8f6535_100%)] px-5 py-2.5 text-sm font-semibold uppercase tracking-[0.16em] text-white shadow-[0_16px_30px_rgba(143,101,53,0.24)]'>
            Buy
          </span>
        </button>
      ))}
    </div>
  );
}
