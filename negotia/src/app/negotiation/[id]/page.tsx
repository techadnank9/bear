'use client';

import { useUser } from '@stackframe/stack';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  NegotiationTracker,
  NegotiationStatus,
} from '@/components/NegotiationTracker';

interface NegotiationData {
  id: string;
  hotelName: string;
  checkIn: string;
  checkOut: string;
  websitePrice: number;
  negotiatedPrice?: number;
  status: NegotiationStatus;
}

export default function NegotiationPage() {
  const user = useUser({ or: 'redirect' });
  const params = useParams();
  const negotiationId = params.id as string;
  const [negotiation, setNegotiation] = useState<NegotiationData | null>(null);

  useEffect(() => {
    // Simulate progressive status updates for demo
    const statuses: NegotiationStatus[] = [
      'searching_contact',
      'email_sent',
      'calling_hotel',
      'waiting_response',
      'completed',
    ];

    let i = 0;

    // Initial state
    setNegotiation({
      id: negotiationId,
      hotelName: 'Bay Plaza Hotel',
      checkIn: '2026-05-20',
      checkOut: '2026-05-22',
      websitePrice: 165,
      status: statuses[0],
    });

    const interval = setInterval(() => {
      i++;
      if (i >= statuses.length) {
        clearInterval(interval);
        return;
      }
      setNegotiation((prev) =>
        prev
          ? {
              ...prev,
              status: statuses[i],
              ...(statuses[i] === 'completed' ? { negotiatedPrice: 150 } : {}),
            }
          : prev,
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [negotiationId]);

  if (!negotiation) {
    return (
      <div className='flex min-h-[50vh] items-center justify-center'>
        <div className='h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600' />
      </div>
    );
  }

  return (
    <div className='mx-auto max-w-2xl px-6 py-10'>
      <h1 className='mb-2 text-2xl font-bold text-gray-900'>
        Negotiation in Progress
      </h1>
      <p className='mb-8 text-gray-500'>
        {negotiation.checkIn} → {negotiation.checkOut}
      </p>

      <NegotiationTracker
        currentStatus={negotiation.status}
        hotelName={negotiation.hotelName}
        websitePrice={negotiation.websitePrice}
        negotiatedPrice={negotiation.negotiatedPrice}
      />

      {negotiation.status === 'completed' && negotiation.negotiatedPrice && (
        <div className='mt-6 text-center'>
          <p className='text-sm text-gray-500'>
            Want to book at the negotiated rate? The hotel will send you a
            direct booking link via email.
          </p>
        </div>
      )}
    </div>
  );
}
