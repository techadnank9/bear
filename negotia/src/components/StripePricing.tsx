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
    <div className='grid gap-4 sm:grid-cols-2'>
      {STRIPE_PRODUCTS.map((p) => (
        <button
          key={p.id}
          onClick={() => handleCheckout(p.id)}
          className='flex flex-col items-start rounded-lg border border-gray-200 p-5 text-left hover:border-blue-400 hover:bg-blue-50'
        >
          <span className='font-medium text-gray-900'>{p.label}</span>
          <span className='mt-1 text-sm text-gray-500'>{p.price}</span>
        </button>
      ))}
    </div>
  );
}
