'use client';

import { useEffect, useRef, useState } from 'react';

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

interface LocationSuggestion {
  label: string;
  secondary: string | null;
  type: string | null;
}

export function SearchForm({ onSearch, loading }: SearchFormProps) {
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
  const [autocompleteAvailable, setAutocompleteAvailable] = useState(true);
  const locationFieldRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ location, checkIn, checkOut, guests });
  };

  useEffect(() => {
    if (location.trim().length < 2) {
      setSuggestions([]);
      setIsFetchingSuggestions(false);
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      try {
        setIsFetchingSuggestions(true);
        const response = await fetch(
          `/api/locations/autocomplete?q=${encodeURIComponent(location.trim())}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          setSuggestions([]);
          return;
        }

        const data = (await response.json()) as {
          suggestions?: LocationSuggestion[];
          configured?: boolean;
        };

        setSuggestions(data.suggestions ?? []);
        setAutocompleteAvailable(data.configured ?? true);
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          setSuggestions([]);
        }
      } finally {
        setIsFetchingSuggestions(false);
      }
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [location]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        locationFieldRef.current &&
        !locationFieldRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleSuggestionSelect = (suggestion: LocationSuggestion) => {
    setLocation(suggestion.label);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const shouldShowSuggestions =
    showSuggestions && autocompleteAvailable && (suggestions.length > 0 || isFetchingSuggestions);

  return (
    <form onSubmit={handleSubmit} className='w-full max-w-6xl'>
      <div className='rounded-[2rem] border border-[color:var(--surface-border)] bg-[color:var(--surface-strong)]/92 p-4 shadow-[var(--shadow)] backdrop-blur sm:p-6'>
        <div className='grid gap-4 lg:grid-cols-[1.3fr_1fr_1fr_0.9fr]'>
        <div ref={locationFieldRef} className='relative'>
          <label className='mb-2 block text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--muted)]'>
            Location
          </label>
          <input
            type='text'
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder='San Francisco'
            autoComplete='off'
            required
            className='w-full rounded-[1.2rem] border border-[color:var(--surface-border)] bg-white/80 px-4 py-4 text-base text-[color:var(--foreground)] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] outline-none transition placeholder:text-[color:var(--muted)] focus:border-[color:var(--accent)] focus:bg-white focus:ring-4 focus:ring-[rgba(175,132,82,0.14)]'
          />
          {shouldShowSuggestions && (
            <div className='absolute left-0 right-0 top-[calc(100%+0.6rem)] z-20 overflow-hidden rounded-[1.4rem] border border-[color:var(--surface-border)] bg-[color:var(--surface-strong)] shadow-[0_20px_50px_rgba(63,42,16,0.16)]'>
              {isFetchingSuggestions && (
                <div className='px-4 py-3 text-sm text-[color:var(--muted)]'>
                  Searching locations...
                </div>
              )}
              {!isFetchingSuggestions &&
                suggestions.map((suggestion) => (
                  <button
                    key={`${suggestion.label}-${suggestion.secondary ?? ''}`}
                    type='button'
                    onMouseDown={(event) => {
                      event.preventDefault();
                      handleSuggestionSelect(suggestion);
                    }}
                    className='flex w-full items-start justify-between gap-4 border-t border-[rgba(105,79,41,0.08)] px-4 py-3 text-left first:border-t-0 hover:bg-white/75'
                  >
                    <span>
                      <span className='block text-sm font-semibold text-[color:var(--foreground)]'>
                        {suggestion.label}
                      </span>
                      {suggestion.secondary && (
                        <span className='mt-1 block text-xs text-[color:var(--muted)]'>
                          {suggestion.secondary}
                        </span>
                      )}
                    </span>
                    {suggestion.type && (
                      <span className='rounded-full bg-[rgba(175,132,82,0.12)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent-strong)]'>
                        {suggestion.type}
                      </span>
                    )}
                  </button>
                ))}
            </div>
          )}
          {!autocompleteAvailable && location.length >= 2 && (
            <p className='mt-2 text-xs text-[color:var(--muted)]'>
              Add `APIFY_TOKEN` to enable live location suggestions.
            </p>
          )}
        </div>
        <div>
          <label className='mb-2 block text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--muted)]'>
            Check-in
          </label>
          <input
            type='date'
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            required
            className='w-full rounded-[1.2rem] border border-[color:var(--surface-border)] bg-white/80 px-4 py-4 text-base text-[color:var(--foreground)] outline-none transition focus:border-[color:var(--accent)] focus:bg-white focus:ring-4 focus:ring-[rgba(175,132,82,0.14)]'
          />
        </div>
        <div>
          <label className='mb-2 block text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--muted)]'>
            Check-out
          </label>
          <input
            type='date'
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            required
            className='w-full rounded-[1.2rem] border border-[color:var(--surface-border)] bg-white/80 px-4 py-4 text-base text-[color:var(--foreground)] outline-none transition focus:border-[color:var(--accent)] focus:bg-white focus:ring-4 focus:ring-[rgba(175,132,82,0.14)]'
          />
        </div>
        <div>
          <label className='mb-2 block text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--muted)]'>
            Guests
          </label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className='w-full appearance-none rounded-[1.2rem] border border-[color:var(--surface-border)] bg-white/80 px-4 py-4 text-base text-[color:var(--foreground)] outline-none transition focus:border-[color:var(--accent)] focus:bg-white focus:ring-4 focus:ring-[rgba(175,132,82,0.14)]'
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} guest{n > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>
      </div>
      <div className='mt-6 flex justify-center lg:justify-start'>
        <button
          type='submit'
          disabled={loading}
          className='rounded-full border border-[color:var(--accent)] bg-[linear-gradient(135deg,#c49a63_0%,#8f6535_100%)] px-8 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-white shadow-[0_20px_45px_rgba(143,101,53,0.34)] transition hover:translate-y-[-1px] hover:shadow-[0_24px_50px_rgba(143,101,53,0.38)] disabled:cursor-not-allowed disabled:opacity-50'
        >
          {loading ? 'Searching...' : 'Search Hotels'}
        </button>
      </div>
    </form>
  );
}
