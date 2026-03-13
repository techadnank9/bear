import { NextResponse } from 'next/server';

// Demo hotel data — in production, proxy to RapidAPI or similar
const DEMO_HOTELS = [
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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const location = searchParams.get('location') || '';

  // In production: call RapidAPI hotel search endpoint
  // Filter demo data by location (case-insensitive partial match)
  const filtered = location
    ? DEMO_HOTELS.filter((h) =>
        h.location.toLowerCase().includes(location.toLowerCase()),
      )
    : DEMO_HOTELS;

  return NextResponse.json({ hotels: filtered });
}
