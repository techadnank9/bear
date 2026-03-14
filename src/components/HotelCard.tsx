'use client';

import { useState } from 'react';

interface HotelPrice {
  source: string;
  price: number;
  bookingUrl: string;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  rating: number;
  image: string;
  prices: HotelPrice[];
}

interface HotelCardProps {
  hotel: Hotel;
  onNegotiate: (hotel: Hotel) => void;
}

export function HotelCard({ hotel, onNegotiate }: HotelCardProps) {
  const lowestPrice = Math.min(...hotel.prices.map((p) => p.price));
  const [expanded, setExpanded] = useState(false);

  return (
    <div className='overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm'>
      <div className='aspect-[16/10] bg-gray-100'>
        <img
          src={hotel.image}
          alt={hotel.name}
          className='h-full w-full object-cover'
        />
      </div>
      <div className='p-4'>
        <div className='flex items-start justify-between'>
          <div>
            <h3 className='text-base font-semibold text-gray-900'>
              {hotel.name}
            </h3>
            <p className='text-sm text-gray-500'>{hotel.location}</p>
          </div>
          <div className='flex items-center gap-1 text-sm text-yellow-600'>
            ★ {hotel.rating}
          </div>
        </div>

        <div className='mt-3'>
          <button
            onClick={() => setExpanded(!expanded)}
            className='text-sm font-medium text-blue-600 hover:text-blue-800'
          >
            {expanded ? 'Hide prices' : 'Compare prices'} →
          </button>

          {expanded && (
            <div className='mt-2 space-y-1'>
              {hotel.prices.map((p) => (
                <div
                  key={p.source}
                  className='flex items-center justify-between rounded-lg bg-gray-50 px-3 py-1.5 text-sm'
                >
                  <span className='text-gray-600'>{p.source}</span>
                  <span
                    className={`font-medium ${
                      p.price === lowestPrice
                        ? 'text-green-600'
                        : 'text-gray-900'
                    }`}
                  >
                    ${p.price}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className='mt-4 flex items-center justify-between gap-3'>
          <div>
            <span className='text-sm text-gray-500'>From </span>
            <span className='text-lg font-bold text-gray-900'>
              ${lowestPrice}
            </span>
            <span className='text-sm text-gray-500'> /night</span>
          </div>
          <button
            onClick={() => onNegotiate(hotel)}
            className='rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700'
          >
            Negotiate Price
          </button>
        </div>
      </div>
    </div>
  );
}
