'use client';

import { useUser } from '@stackframe/stack';
import Link from 'next/link';
import { NegotiationStatus } from '@/components/NegotiationTracker';

// Demo data — in production, fetched from your database
const DEMO_NEGOTIATIONS = [
  {
    id: 'neg_001',
    hotelName: 'Bay Plaza Hotel',
    location: 'San Francisco, CA',
    checkIn: '2026-05-20',
    checkOut: '2026-05-22',
    websitePrice: 165,
    negotiatedPrice: 150,
    status: 'completed' as NegotiationStatus,
    savings: 30,
  },
  {
    id: 'neg_002',
    hotelName: 'Marina Inn',
    location: 'San Francisco, CA',
    checkIn: '2026-06-10',
    checkOut: '2026-06-13',
    websitePrice: 199,
    negotiatedPrice: undefined,
    status: 'calling_hotel' as NegotiationStatus,
    savings: undefined,
  },
];

const STATUS_BADGE: Record<
  NegotiationStatus,
  { label: string; className: string }
> = {
  searching_contact: {
    label: 'Searching',
    className: 'bg-yellow-100 text-yellow-700',
  },
  email_sent: { label: 'Email Sent', className: 'bg-blue-100 text-blue-700' },
  calling_hotel: {
    label: 'Calling',
    className: 'bg-purple-100 text-purple-700',
  },
  waiting_response: {
    label: 'Waiting',
    className: 'bg-orange-100 text-orange-700',
  },
  completed: {
    label: 'Complete',
    className: 'bg-green-100 text-green-700',
  },
  failed: { label: 'Failed', className: 'bg-red-100 text-red-700' },
};

export default function DashboardPage() {
  const user = useUser({ or: 'redirect' });

  return (
    <div className='mx-auto max-w-4xl px-6 py-10'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>My Negotiations</h1>
          <p className='mt-1 text-gray-500'>
            Welcome back, {user.displayName ?? user.primaryEmail}
          </p>
        </div>
        <Link
          href='/'
          className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700'
        >
          New Search
        </Link>
      </div>

      <div className='mt-8 space-y-4'>
        {DEMO_NEGOTIATIONS.length === 0 ? (
          <div className='rounded-xl border border-dashed border-gray-300 py-16 text-center'>
            <p className='text-gray-500'>No negotiations yet.</p>
            <Link
              href='/'
              className='mt-2 inline-block text-sm font-medium text-blue-600 hover:text-blue-800'
            >
              Search hotels to get started →
            </Link>
          </div>
        ) : (
          DEMO_NEGOTIATIONS.map((neg) => {
            const badge = STATUS_BADGE[neg.status];
            return (
              <Link
                key={neg.id}
                href={`/negotiation/${neg.id}`}
                className='flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm'
              >
                <div>
                  <h3 className='font-semibold text-gray-900'>
                    {neg.hotelName}
                  </h3>
                  <p className='text-sm text-gray-500'>
                    {neg.location} · {neg.checkIn} → {neg.checkOut}
                  </p>
                </div>
                <div className='flex items-center gap-4'>
                  {neg.savings && (
                    <span className='text-sm font-medium text-green-600'>
                      -${neg.savings} saved
                    </span>
                  )}
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
