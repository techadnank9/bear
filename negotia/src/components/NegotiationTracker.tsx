export type NegotiationStatus =
  | 'searching_contact'
  | 'email_sent'
  | 'calling_hotel'
  | 'waiting_response'
  | 'completed'
  | 'failed';

const STATUS_CONFIG: Record<
  NegotiationStatus,
  { label: string; color: string; icon: string }
> = {
  searching_contact: {
    label: 'Searching hotel contact',
    color: 'text-yellow-600 bg-yellow-50',
    icon: '🔍',
  },
  email_sent: {
    label: 'Negotiation email sent',
    color: 'text-blue-600 bg-blue-50',
    icon: '📧',
  },
  calling_hotel: {
    label: 'Calling hotel',
    color: 'text-purple-600 bg-purple-50',
    icon: '📞',
  },
  waiting_response: {
    label: 'Waiting for response',
    color: 'text-orange-600 bg-orange-50',
    icon: '⏳',
  },
  completed: {
    label: 'Negotiation complete',
    color: 'text-green-600 bg-green-50',
    icon: '✅',
  },
  failed: {
    label: 'Could not negotiate',
    color: 'text-red-600 bg-red-50',
    icon: '❌',
  },
};

const STATUS_ORDER: NegotiationStatus[] = [
  'searching_contact',
  'email_sent',
  'calling_hotel',
  'waiting_response',
  'completed',
];

interface NegotiationTrackerProps {
  currentStatus: NegotiationStatus;
  hotelName: string;
  websitePrice: number;
  negotiatedPrice?: number;
}

export function NegotiationTracker({
  currentStatus,
  hotelName,
  websitePrice,
  negotiatedPrice,
}: NegotiationTrackerProps) {
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);

  return (
    <div className='rounded-xl border border-gray-200 bg-white p-6'>
      <h3 className='text-lg font-semibold text-gray-900'>{hotelName}</h3>

      <div className='mt-6 space-y-4'>
        {STATUS_ORDER.map((status, i) => {
          const config = STATUS_CONFIG[status];
          const isActive = status === currentStatus;
          const isDone = i < currentIndex || currentStatus === 'completed';

          return (
            <div key={status} className='flex items-center gap-3'>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                  isDone
                    ? 'bg-green-100 text-green-600'
                    : isActive
                      ? config.color
                      : 'bg-gray-100 text-gray-400'
                }`}
              >
                {isDone && !isActive ? '✓' : config.icon}
              </div>
              <span
                className={`text-sm font-medium ${
                  isActive
                    ? 'text-gray-900'
                    : isDone
                      ? 'text-gray-500'
                      : 'text-gray-400'
                }`}
              >
                {config.label}
              </span>
              {isActive && currentStatus !== 'completed' && (
                <div className='h-3 w-3 animate-pulse rounded-full bg-blue-400' />
              )}
            </div>
          );
        })}
      </div>

      {currentStatus === 'completed' && negotiatedPrice && (
        <div className='mt-6 rounded-lg bg-green-50 p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-gray-500'>Website Price</p>
              <p className='text-lg font-semibold text-gray-400 line-through'>
                ${websitePrice}
              </p>
            </div>
            <div className='text-right'>
              <p className='text-sm text-gray-500'>Negotiated Price</p>
              <p className='text-lg font-semibold text-green-600'>
                ${negotiatedPrice}
              </p>
            </div>
          </div>
          <div className='mt-3 rounded-lg bg-green-100 px-4 py-2 text-center'>
            <span className='text-sm font-medium text-green-700'>
              You save ${(websitePrice - negotiatedPrice).toFixed(0)} per night!
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
