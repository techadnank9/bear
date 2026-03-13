'use client';

import { useState } from 'react';

interface SearchFormProps {
  onSearch: (params: SearchParams) => void;
  loading?: boolean;
}

export interface SearchParams {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

export function SearchForm({ onSearch, loading }: SearchFormProps) {
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ location, checkIn, checkOut, guests });
  };

  return (
    <form onSubmit={handleSubmit} className='w-full max-w-4xl'>
      <div className='grid gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-lg sm:grid-cols-2 lg:grid-cols-4'>
        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            Location
          </label>
          <input
            type='text'
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder='San Francisco'
            required
            className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
          />
        </div>
        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            Check-in
          </label>
          <input
            type='date'
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            required
            className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
          />
        </div>
        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            Check-out
          </label>
          <input
            type='date'
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            required
            className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
          />
        </div>
        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            Guests
          </label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className='w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} guest{n > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className='mt-4 flex justify-center'>
        <button
          type='submit'
          disabled={loading}
          className='rounded-xl bg-blue-600 px-8 py-3 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-50'
        >
          {loading ? 'Searching...' : 'Search Hotels'}
        </button>
      </div>
    </form>
  );
}
