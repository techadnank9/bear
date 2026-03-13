'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { useUser, useStackApp } from '@stackframe/stack';
import { HotelCard, Hotel } from '@/components/HotelCard';
import { SearchForm, SearchParams } from '@/components/SearchForm';

// Demo data — in production, fetched from /api/hotels/search
const DEMO_HOTELS: Hotel[] = [
  {
    id: 'hotel_bay_plaza',
    name: 'Bay Plaza Hotel',
    location: 'San Francisco, CA',
    rating: 4.2,
    image:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=400&fit=crop',
    prices: [
      { source: 'Booking.com', price: 181, bookingUrl: '#' },
      { source: 'Expedia', price: 172, bookingUrl: '#' },
      { source: 'Agoda', price: 165, bookingUrl: '#' },
      { source: 'Hotels.com', price: 178, bookingUrl: '#' },
    ],
  },
  {
    id: 'hotel_marina_inn',
    name: 'Marina Inn',
    location: 'San Francisco, CA',
    rating: 4.5,
    image:
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&h=400&fit=crop',
    prices: [
      { source: 'Booking.com', price: 225, bookingUrl: '#' },
      { source: 'Expedia', price: 210, bookingUrl: '#' },
      { source: 'Agoda', price: 199, bookingUrl: '#' },
    ],
  },
  {
    id: 'hotel_pacific_heights',
    name: 'Pacific Heights Boutique',
    location: 'San Francisco, CA',
    rating: 4.7,
    image:
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=600&h=400&fit=crop',
    prices: [
      { source: 'Booking.com', price: 310, bookingUrl: '#' },
      { source: 'Expedia', price: 295, bookingUrl: '#' },
      { source: 'Hotels.com', price: 288, bookingUrl: '#' },
    ],
  },
  {
    id: 'hotel_fishermans_wharf',
    name: 'Wharf Side Lodge',
    location: 'San Francisco, CA',
    rating: 3.9,
    image:
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&h=400&fit=crop',
    prices: [
      { source: 'Booking.com', price: 145, bookingUrl: '#' },
      { source: 'Expedia', price: 138, bookingUrl: '#' },
      { source: 'Agoda', price: 132, bookingUrl: '#' },
      { source: 'Hotels.com', price: 140, bookingUrl: '#' },
    ],
  },
];

function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const user = useUser();
  const app = useStackApp();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);

  const location = searchParams.get('location') || '';
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const guests = Number(searchParams.get('guests') || 2);

  useEffect(() => {
    // Simulate API delay, then show demo data
    const timer = setTimeout(() => {
      setHotels(DEMO_HOTELS);
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [location]);

  const handleNegotiate = async (hotel: Hotel) => {
    if (!user) {
      app.redirectToSignIn();
      return;
    }

    // Start negotiation via API
    const lowestPrice = Math.min(...hotel.prices.map((p) => p.price));

    try {
      const authJson = await user.getAuthJson();
      const res = await fetch('/api/negotiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authJson.accessToken
            ? { 'x-stack-access-token': authJson.accessToken }
            : {}),
        },
        body: JSON.stringify({
          hotelId: hotel.id,
          hotelName: hotel.name,
          checkIn,
          checkOut,
          guests,
          websitePrice: lowestPrice,
        }),
      });

      if (res.status === 402) {
        router.push('/pricing');
        return;
      }

      if (!res.ok) {
        alert('Failed to start negotiation. Please try again.');
        return;
      }

      const { negotiationId } = await res.json();
      router.push(`/negotiation/${negotiationId}`);
    } catch {
      alert('Network error. Please try again.');
    }
  };

  const handleNewSearch = (params: SearchParams) => {
    const query = new URLSearchParams({
      location: params.location,
      checkIn: params.checkIn,
      checkOut: params.checkOut,
      guests: String(params.guests),
    });
    router.push(`/results?${query.toString()}`);
  };

  return (
    <div className='mx-auto max-w-6xl px-6 py-10'>
      <div className='mb-8'>
        <SearchForm onSearch={handleNewSearch} loading={loading} />
      </div>

      {location && (
        <h2 className='mb-6 text-2xl font-bold text-gray-900'>
          Hotels in {location}
          {checkIn && checkOut && (
            <span className='ml-2 text-base font-normal text-gray-500'>
              {checkIn} → {checkOut} · {guests} guest{guests > 1 ? 's' : ''}
            </span>
          )}
        </h2>
      )}

      {loading ? (
        <div className='grid gap-6 sm:grid-cols-2'>
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className='h-80 animate-pulse rounded-xl bg-gray-100'
            />
          ))}
        </div>
      ) : hotels.length === 0 ? (
        <p className='text-center text-gray-500'>
          No hotels found. Try a different location.
        </p>
      ) : (
        <div className='grid gap-6 sm:grid-cols-2'>
          {hotels.map((hotel) => (
            <HotelCard
              key={hotel.id}
              hotel={hotel}
              onNegotiate={handleNegotiate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className='flex min-h-[50vh] items-center justify-center'>
          <div className='h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600' />
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
