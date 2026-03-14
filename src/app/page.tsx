'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SearchForm, SearchParams } from '@/components/SearchForm';

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const destinations = [
    { city: 'Paris', mark: '🗼' },
    { city: 'London', mark: '🎡' },
    { city: 'Tokyo', mark: '⛩️' },
    { city: 'New York', mark: '🗽' },
    { city: 'Dubai', mark: '🏙️' },
    { city: 'Barcelona', mark: '🌊' },
    { city: 'Rome', mark: '🏛️' },
    { city: 'Singapore', mark: '🦁' },
  ];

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
    <div className='relative overflow-hidden'>
      <div className='absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,248,235,0.92),rgba(245,239,228,0)_36%),linear-gradient(180deg,#f8f1e6_0%,#f5efe4_42%,#efe5d6_100%)]' />
      <div className='absolute left-[-8rem] top-28 h-72 w-72 rounded-full bg-[rgba(196,154,99,0.16)] blur-3xl' />
      <div className='absolute right-[-6rem] top-40 h-80 w-80 rounded-full bg-[rgba(125,93,54,0.10)] blur-3xl' />

      <section className='relative mx-auto flex min-h-[calc(100vh-96px)] max-w-7xl flex-col justify-center px-6 pb-16 pt-12 sm:px-8 lg:pb-24 lg:pt-16'>
        <div className='mx-auto max-w-4xl text-center'>
          <div>
            <p className='mb-5 text-xs font-semibold uppercase tracking-[0.35em] text-[color:var(--accent-strong)]'>
              Private-rate hotel concierge
            </p>
            <h1 className='text-5xl font-semibold tracking-[-0.06em] text-[color:var(--foreground)] sm:text-6xl lg:text-7xl'>
              Reserve the stay you want.
              <span className='block text-[color:var(--accent-strong)]'>
                Let AI negotiate the rate.
              </span>
            </h1>
            <p className='mx-auto mt-6 max-w-2xl text-lg leading-8 text-[color:var(--muted)] sm:text-xl'>
              Negotia compares public prices, approaches the hotel directly, and
              returns a more discreet premium offer for travelers who would
              rather arrive upgraded than overcharged.
            </p>

            <div className='mt-10 flex flex-wrap justify-center gap-3 text-sm text-[color:var(--foreground)]'>
              <div className='rounded-full border border-[color:var(--surface-border)] bg-white/55 px-4 py-2 shadow-sm'>
                Direct hotel outreach
              </div>
              <div className='rounded-full border border-[color:var(--surface-border)] bg-white/55 px-4 py-2 shadow-sm'>
                Rate comparison across major OTAs
              </div>
              <div className='rounded-full border border-[color:var(--surface-border)] bg-white/55 px-4 py-2 shadow-sm'>
                Designed for premium leisure stays
              </div>
            </div>
          </div>

          <div className='mx-auto mt-12 max-w-5xl rounded-[2.25rem] border border-[color:var(--surface-border)] bg-[linear-gradient(180deg,rgba(255,250,241,0.78),rgba(255,248,237,0.55))] p-6 shadow-[var(--shadow)] backdrop-blur sm:p-8'>
            <div className='mb-6 flex flex-col items-center justify-center gap-4 text-center'>
              <div>
                <p className='text-xs font-semibold uppercase tracking-[0.3em] text-[color:var(--accent-strong)]'>
                  Begin your search
                </p>
                <h2 className='mt-2 text-2xl font-semibold tracking-[-0.04em] text-[color:var(--foreground)]'>
                  Luxury booking, sharper price
                </h2>
              </div>
              <div className='rounded-full border border-[color:var(--surface-border)] bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-[color:var(--muted)]'>
                Concierge AI
              </div>
            </div>

            <SearchForm onSearch={handleSearch} loading={loading} />
          </div>
        </div>

        <div className='mt-14 grid gap-6 lg:grid-cols-3'>
          <div className='rounded-[2rem] border border-[color:var(--surface-border)] bg-white/60 p-6 shadow-[0_18px_40px_rgba(63,42,16,0.08)] backdrop-blur'>
            <div className='mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(196,154,99,0.18)] text-2xl'>
              🔎
            </div>
            <h3 className='text-2xl font-semibold tracking-[-0.03em] text-[color:var(--foreground)]'>
              Market-aware pricing
            </h3>
            <p className='mt-3 text-base leading-7 text-[color:var(--muted)]'>
              Review live market rates across major booking platforms before we
              open a direct conversation with the property.
            </p>
          </div>
          <div className='rounded-[2rem] border border-[color:var(--surface-border)] bg-white/60 p-6 shadow-[0_18px_40px_rgba(63,42,16,0.08)] backdrop-blur'>
            <div className='mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(175,132,82,0.16)] text-2xl'>
              🥂
            </div>
            <h3 className='text-2xl font-semibold tracking-[-0.03em] text-[color:var(--foreground)]'>
              Direct-rate negotiation
            </h3>
            <p className='mt-3 text-base leading-7 text-[color:var(--muted)]'>
              Our AI negotiates like a discreet booking concierge, aiming for a
              better rate or a higher-value stay package.
            </p>
          </div>
          <div className='rounded-[2rem] border border-[color:var(--surface-border)] bg-white/60 p-6 shadow-[0_18px_40px_rgba(63,42,16,0.08)] backdrop-blur'>
            <div className='mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(111,149,108,0.16)] text-2xl'>
              ✨
            </div>
            <h3 className='text-2xl font-semibold tracking-[-0.03em] text-[color:var(--foreground)]'>
              Elevated outcomes
            </h3>
            <p className='mt-3 text-base leading-7 text-[color:var(--muted)]'>
              Secure a more refined booking experience with less rate friction,
              fewer middlemen, and a stronger chance at value-added perks.
            </p>
          </div>
        </div>
      </section>

      <section className='relative mx-auto max-w-7xl px-6 py-20 sm:px-8 lg:py-28'>
        <div className='mx-auto max-w-3xl text-center'>
          <p className='text-xs font-semibold uppercase tracking-[0.32em] text-[color:var(--accent-strong)]'>
            From search to savings
          </p>
          <h2 className='mt-4 text-4xl font-semibold tracking-[-0.05em] text-[color:var(--foreground)] sm:text-5xl'>
            A cleaner path from hotel search to direct-rate savings
          </h2>
          <p className='mx-auto mt-5 max-w-2xl text-lg leading-8 text-[color:var(--muted)]'>
            No awkward calls. No back-and-forth guesswork. Just a polished
            negotiation flow that turns public prices into a smarter private
            booking conversation.
          </p>
        </div>

        <div className='mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4'>
          <div className='rounded-[2rem] border border-[color:var(--surface-border)] bg-white/60 p-7 shadow-[0_16px_36px_rgba(63,42,16,0.08)]'>
            <div className='flex items-center gap-4'>
              <span className='text-5xl font-semibold tracking-[-0.08em] text-[rgba(175,132,82,0.42)]'>
                01
              </span>
              <span className='flex h-12 w-12 items-center justify-center rounded-2xl border border-[color:var(--surface-border)] bg-white/70 text-xl'>
                🔎
              </span>
            </div>
            <h3 className='mt-7 text-2xl font-semibold tracking-[-0.03em] text-[color:var(--foreground)]'>
              Search and compare
            </h3>
            <p className='mt-4 text-base leading-8 text-[color:var(--muted)]'>
              Enter your destination and dates. Negotia surfaces public hotel
              pricing across major booking platforms so you can see the market
              before making a move.
            </p>
          </div>
          <div className='rounded-[2rem] border border-[color:var(--surface-border)] bg-white/60 p-7 shadow-[0_16px_36px_rgba(63,42,16,0.08)]'>
            <div className='flex items-center gap-4'>
              <span className='text-5xl font-semibold tracking-[-0.08em] text-[rgba(175,132,82,0.42)]'>
                02
              </span>
              <span className='flex h-12 w-12 items-center justify-center rounded-2xl border border-[color:var(--surface-border)] bg-white/70 text-xl'>
                ✉️
              </span>
            </div>
            <h3 className='mt-7 text-2xl font-semibold tracking-[-0.03em] text-[color:var(--foreground)]'>
              AI drafts the approach
            </h3>
            <p className='mt-4 text-base leading-8 text-[color:var(--muted)]'>
              Once you choose a hotel, Negotia prepares a professional outreach
              message referencing the strongest public rates and asking for a
              better direct offer.
            </p>
          </div>
          <div className='rounded-[2rem] border border-[color:var(--surface-border)] bg-white/60 p-7 shadow-[0_16px_36px_rgba(63,42,16,0.08)]'>
            <div className='flex items-center gap-4'>
              <span className='text-5xl font-semibold tracking-[-0.08em] text-[rgba(175,132,82,0.42)]'>
                03
              </span>
              <span className='flex h-12 w-12 items-center justify-center rounded-2xl border border-[color:var(--surface-border)] bg-white/70 text-xl'>
                🤝
              </span>
            </div>
            <h3 className='mt-7 text-2xl font-semibold tracking-[-0.03em] text-[color:var(--foreground)]'>
              We manage negotiation
            </h3>
            <p className='mt-4 text-base leading-8 text-[color:var(--muted)]'>
              Follow-ups, price comparisons, and counterpoints are handled for
              you, with everything kept tidy and traceable instead of buried in
              scattered booking tabs.
            </p>
          </div>
          <div className='rounded-[2rem] border border-[color:var(--surface-border)] bg-white/60 p-7 shadow-[0_16px_36px_rgba(63,42,16,0.08)]'>
            <div className='flex items-center gap-4'>
              <span className='text-5xl font-semibold tracking-[-0.08em] text-[rgba(175,132,82,0.42)]'>
                04
              </span>
              <span className='flex h-12 w-12 items-center justify-center rounded-2xl border border-[color:var(--surface-border)] bg-white/70 text-xl'>
                📉
              </span>
            </div>
            <h3 className='mt-7 text-2xl font-semibold tracking-[-0.03em] text-[color:var(--foreground)]'>
              You save with confidence
            </h3>
            <p className='mt-4 text-base leading-8 text-[color:var(--muted)]'>
              Review the negotiated offer, compare it to OTA pricing, and book
              directly when the deal is worth taking, often at a noticeably
              better rate.
            </p>
          </div>
        </div>
      </section>

      <section className='relative mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:py-16'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.32em] text-[color:var(--accent-strong)]'>
              Popular destinations
            </p>
            <h2 className='mt-3 text-4xl font-semibold tracking-[-0.05em] text-[color:var(--foreground)] sm:text-5xl'>
              Start with cities where direct-rate conversations matter
            </h2>
            <p className='mt-4 max-w-2xl text-lg leading-8 text-[color:var(--muted)]'>
              Browse standout destinations where premium hotels, OTA pricing,
              and direct booking opportunities create room to negotiate.
            </p>
          </div>
          <div className='rounded-full border border-[color:var(--surface-border)] bg-white/65 px-5 py-2 text-sm font-medium text-[color:var(--muted)] shadow-sm'>
            More cities coming soon
          </div>
        </div>

        <div className='mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4'>
          {destinations.map((destination) => (
            <div
              key={destination.city}
              className='rounded-[2rem] border border-[color:var(--surface-border)] bg-white/65 p-7 shadow-[0_16px_36px_rgba(63,42,16,0.08)] transition hover:translate-y-[-2px] hover:shadow-[0_20px_44px_rgba(63,42,16,0.12)]'
            >
              <div className='text-4xl'>{destination.mark}</div>
              <h3 className='mt-10 text-2xl font-semibold tracking-[-0.03em] text-[color:var(--foreground)]'>
                {destination.city}
              </h3>
              <p className='mt-3 text-base text-[color:var(--muted)]'>
                Hotels available for direct-rate negotiation
              </p>
              <div className='mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-[color:var(--accent-strong)]'>
                Explore destination
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className='px-6 py-20 sm:px-8 lg:py-28'>
        <div className='mx-auto max-w-7xl rounded-[2.8rem] bg-[linear-gradient(180deg,#101a2c_0%,#0d1727_100%)] px-8 py-16 text-white shadow-[0_36px_100px_rgba(12,21,38,0.36)] sm:px-12 lg:px-16'>
          <div className='mx-auto max-w-3xl text-center'>
            <p className='text-xs font-semibold uppercase tracking-[0.32em] text-[rgba(227,196,147,0.88)]'>
              Why hotels respond to Negotia
            </p>
            <h2 className='mt-4 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl'>
              Hotels prefer direct bookings when the conversation is handled
              well
            </h2>
            <p className='mt-5 text-lg leading-8 text-[rgba(231,235,242,0.74)]'>
              Negotia approaches properties with the tone, pricing context, and
              discretion they expect, so the request feels credible instead of
              transactional.
            </p>
          </div>

          <div className='mt-14 grid gap-6 lg:grid-cols-3'>
            <div className='rounded-[2rem] border border-white/10 bg-white/6 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'>
              <div className='flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl'>
                🛡️
              </div>
              <h3 className='mt-6 text-2xl font-semibold tracking-[-0.03em]'>
                Privacy first
              </h3>
              <p className='mt-4 text-base leading-8 text-[rgba(231,235,242,0.72)]'>
                Your details stay protected. Negotia only shares what is needed
                for the negotiation flow, and only when the booking path makes
                sense.
              </p>
            </div>
            <div className='rounded-[2rem] border border-white/10 bg-white/6 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'>
              <div className='flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl'>
                📈
              </div>
              <h3 className='mt-6 text-2xl font-semibold tracking-[-0.03em]'>
                Real savings potential
              </h3>
              <p className='mt-4 text-base leading-8 text-[rgba(231,235,242,0.72)]'>
                We negotiate when there is a meaningful reason to do so, using
                current public rates as leverage instead of vague “can you do
                better?” requests.
              </p>
            </div>
            <div className='rounded-[2rem] border border-white/10 bg-white/6 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'>
              <div className='flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl'>
                💌
              </div>
              <h3 className='mt-6 text-2xl font-semibold tracking-[-0.03em]'>
                Professional tone
              </h3>
              <p className='mt-4 text-base leading-8 text-[rgba(231,235,242,0.72)]'>
                Every message is polished, respectful, and aligned with how
                hospitality teams actually speak, making replies more likely and
                negotiations more productive.
              </p>
            </div>
          </div>

          <div className='mt-14 flex justify-center'>
            <button
              type='button'
              onClick={() =>
                document
                  .querySelector('form')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
              className='rounded-full bg-[linear-gradient(135deg,#ddb05f_0%,#c08a3e_100%)] px-9 py-4 text-base font-semibold tracking-[-0.02em] text-[#101a2c] shadow-[0_20px_45px_rgba(192,138,62,0.3)] transition hover:translate-y-[-1px]'
            >
              Start your first negotiation
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
