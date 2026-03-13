'use client';

import { useUser, useStackApp, UserButton } from '@stackframe/stack';
import Link from 'next/link';

export function Navbar() {
  const user = useUser();
  const app = useStackApp();

  return (
    <nav className='sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md'>
      <div className='mx-auto flex max-w-6xl items-center justify-between px-6 py-4'>
        <Link href='/' className='text-xl font-bold text-gray-900'>
          🏨 Negotia
        </Link>

        <div className='flex items-center gap-4'>
          {user ? (
            <>
              <Link
                href='/dashboard'
                className='text-sm font-medium text-gray-600 hover:text-gray-900'
              >
                My Negotiations
              </Link>
              <Link
                href='/pricing'
                className='text-sm font-medium text-gray-600 hover:text-gray-900'
              >
                Buy Credits
              </Link>
              <UserButton />
            </>
          ) : (
            <>
              <button
                onClick={() => app.redirectToSignIn()}
                className='text-sm font-medium text-gray-600 hover:text-gray-900'
              >
                Sign In
              </button>
              <button
                onClick={() => app.redirectToSignUp()}
                className='rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700'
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
