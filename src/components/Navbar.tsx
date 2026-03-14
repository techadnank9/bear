'use client';

import { useUser, useStackApp, UserButton } from '@stackframe/stack';
import Link from 'next/link';

export function Navbar() {
  const user = useUser();
  const app = useStackApp();

  return (
    <nav className='sticky top-0 z-50 px-4 pt-4 sm:px-6'>
      <div className='mx-auto flex max-w-7xl items-center justify-between rounded-full border border-[color:var(--surface-border)] bg-[color:var(--surface)] px-5 py-3 shadow-[0_18px_50px_rgba(63,42,16,0.12)] backdrop-blur-xl sm:px-7'>
        <Link
          href='/'
          className='flex items-center gap-3 text-[1.65rem] font-semibold tracking-[-0.04em] text-[color:var(--foreground)]'
        >
          <span className='flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--surface-border)] bg-white/70 text-xl shadow-sm'>
            🏨
          </span>
          <span>Negotia</span>
        </Link>

        <div className='flex items-center gap-4'>
          {user ? (
            <>
              <Link
                href='/dashboard'
                className='text-sm font-medium text-[color:var(--muted)] transition hover:text-[color:var(--foreground)]'
              >
                My Negotiations
              </Link>
              <Link
                href='/pricing'
                className='text-sm font-medium text-[color:var(--muted)] transition hover:text-[color:var(--foreground)]'
              >
                Buy Credits
              </Link>
              <UserButton />
            </>
          ) : (
            <>
              <button
                onClick={() => app.redirectToSignIn()}
                className='text-sm font-medium text-[color:var(--muted)] transition hover:text-[color:var(--foreground)]'
              >
                Sign In
              </button>
              <button
                onClick={() => app.redirectToSignUp()}
                className='rounded-full border border-[color:var(--accent)] bg-[color:var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(143,101,53,0.28)] transition hover:bg-[color:var(--accent-strong)]'
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
