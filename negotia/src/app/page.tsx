'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SearchForm, SearchParams } from '@/components/SearchForm';

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSearch = (params: SearchParams) => {
    setLoading(true);
    const query = new URLSearchParams({
      location: params.location,
      checkIn: params.checkIn,
      checkOut: params.checkOut,
      guests: String(params.guests),
    });
    router.push(`/results?${query.toString()}`);
  };

  return (
    <div className='flex min-h-[calc(100vh-73px)] flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white px-6'>
      <div className='mb-10 text-center'>
        <h1 className='text-5xl font-bold tracking-tight text-gray-900'>
          Let AI Negotiate
          <br />
          <span className='text-blue-600'>Your Hotel Price</span>
        </h1>
        <p className='mx-auto mt-4 max-w-lg text-lg text-gray-500'>
          Search hotels, compare prices from every booking site, then let our AI
          contact the hotel directly to get you a better deal.
        </p>
      </div>

      <SearchForm onSearch={handleSearch} loading={loading} />

      <div className='mt-16 grid max-w-3xl gap-8 text-center sm:grid-cols-3'>
        <div>
          <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-xl'>
            🔍
          </div>
          <h3 className='font-semibold text-gray-900'>Compare Prices</h3>
          <p className='mt-1 text-sm text-gray-500'>
            Prices from Booking.com, Expedia, Agoda, Hotels.com and more.
          </p>
        </div>
        <div>
          <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-xl'>
            🤖
          </div>
          <h3 className='font-semibold text-gray-900'>AI Negotiation</h3>
          <p className='mt-1 text-sm text-gray-500'>
            Our AI emails and calls the hotel to negotiate a direct booking
            discount.
          </p>
        </div>
        <div>
          <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-xl'>
            💰
          </div>
          <h3 className='font-semibold text-gray-900'>Save Money</h3>
          <p className='mt-1 text-sm text-gray-500'>
            Get the negotiated price — often 10-20% less than the best online
            rate.
          </p>
        </div>
      </div>
    </div>
  );
}
