'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { useUser, useStackApp } from '@stackframe/stack';
import { HotelCard, Hotel } from '@/components/HotelCard';
import { SearchForm, SearchParams } from '@/components/SearchForm';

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
    const controller = new AbortController();

    async function loadHotels() {
      if (!location) {
        setHotels([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const query = new URLSearchParams({
          location,
          checkIn,
          checkOut,
          guests: String(guests),
        });

        const response = await fetch(`/api/hotels/search?${query.toString()}`, {
          signal: controller.signal,
        });

        const data = (await response.json()) as { hotels?: Hotel[] };

        if (!response.ok) {
          setHotels([]);
          return;
        }

        setHotels(data.hotels ?? []);
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          setHotels([]);
        }
      } finally {
        setLoading(false);
      }
    }

    loadHotels();

    return () => controller.abort();
  }, [location, checkIn, checkOut, guests]);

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
    <div className='mx-auto max-w-5xl px-6 py-10'>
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
        <div className='grid gap-5 sm:grid-cols-2'>
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className='h-72 animate-pulse rounded-xl bg-gray-100'
            />
          ))}
        </div>
      ) : hotels.length === 0 ? (
        <p className='text-center text-gray-500'>
          No hotels found. Try a different location.
        </p>
      ) : (
        <div className='grid gap-5 sm:grid-cols-2'>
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
