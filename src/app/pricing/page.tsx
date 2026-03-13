'use client';

import { useUser } from '@stackframe/stack';
import { PhantomPayment } from '@/components/PhantomPayment';
import { StripePricing } from '@/components/StripePricing';

export default function PricingPage() {
  const user = useUser({ or: 'redirect' });

  return (
    <div className='mx-auto max-w-2xl px-6 py-10'>
      <h1 className='text-3xl font-bold text-gray-900'>
        Buy Negotiation Credits
      </h1>
      <p className='mt-2 text-gray-500'>
        Each credit lets our AI negotiate with one hotel on your behalf.
      </p>

      <section className='mt-10'>
        <h2 className='mb-4 text-xl font-semibold text-gray-900'>
          💜 Pay with Crypto (Phantom)
        </h2>
        <PhantomPayment />
      </section>

      <div className='my-10 flex items-center gap-4'>
        <div className='h-px flex-1 bg-gray-200' />
        <span className='text-sm text-gray-400'>or</span>
        <div className='h-px flex-1 bg-gray-200' />
      </div>

      <section>
        <h2 className='mb-4 text-xl font-semibold text-gray-900'>
          💳 Pay with Card (Stripe)
        </h2>
        <StripePricing />
      </section>
    </div>
  );
}
