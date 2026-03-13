'use client';

import { useUser } from '@stackframe/stack';
import { useState } from 'react';

interface CreditPackage {
  credits: number;
  solPrice: number;
  label: string;
}

const PACKAGES: CreditPackage[] = [
  { credits: 1, solPrice: 0.02, label: '1 Negotiation' },
  { credits: 5, solPrice: 0.08, label: '5 Negotiations' },
  { credits: 20, solPrice: 0.25, label: '20 Negotiations' },
];

export function PhantomPayment() {
  const user = useUser({ or: 'redirect' });
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const connectPhantom = async () => {
    if (typeof window === 'undefined') return;
    const provider = (window as any).phantom?.solana;
    if (!provider?.isPhantom) {
      window.open('https://phantom.app/', '_blank');
      return;
    }
    const resp = await provider.connect();
    setWalletAddress(resp.publicKey.toString());
  };

  const handlePurchase = async (pkg: CreditPackage) => {
    if (!walletAddress) return;
    setPurchasing(true);
    setStatus('Preparing transaction...');

    try {
      const provider = (window as any).phantom?.solana;
      const authJson = await user.getAuthJson();
      const authHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (authJson.accessToken) {
        authHeaders['x-stack-access-token'] = authJson.accessToken;
      }

      const intentRes = await fetch('/api/payments/crypto-intent', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ credits: pkg.credits, solPrice: pkg.solPrice }),
      });

      if (!intentRes.ok) throw new Error('Failed to create transaction');

      const { transaction: serializedTx } = await intentRes.json();

      setStatus('Sign the transaction in Phantom...');

      // In production, deserialize serializedTx with @solana/web3.js
      // and pass to signAndSendTransaction
      const { signature } = await provider.signAndSendTransaction(serializedTx);

      setStatus('Confirming on-chain...');

      const confirmRes = await fetch('/api/payments/crypto-confirm', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ signature, credits: pkg.credits }),
      });

      if (confirmRes.ok) {
        setStatus(`${pkg.credits} negotiation credit(s) added!`);
      } else {
        setStatus('Payment confirmation failed. Please contact support.');
      }
    } catch (err: any) {
      setStatus(err.message || 'Payment failed');
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className='space-y-4'>
      {!walletAddress ? (
        <button
          onClick={connectPhantom}
          className='flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-3 font-medium text-white hover:bg-purple-700'
        >
          <svg viewBox='0 0 24 24' className='h-5 w-5' fill='currentColor'>
            <path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93V20h2v-.07A8.003 8.003 0 0019.93 13H20v-2h-.07A8.003 8.003 0 0013 4.07V4h-2v.07A8.003 8.003 0 004.07 11H4v2h.07A8.003 8.003 0 0011 19.93zM12 8a4 4 0 110 8 4 4 0 010-8z' />
          </svg>
          Connect Phantom Wallet
        </button>
      ) : (
        <div className='space-y-3'>
          <p className='text-sm text-gray-500'>
            Wallet: {walletAddress.slice(0, 4)}...{walletAddress.slice(-4)}
          </p>
          {PACKAGES.map((pkg) => (
            <button
              key={pkg.credits}
              disabled={purchasing}
              onClick={() => handlePurchase(pkg)}
              className='flex w-full items-center justify-between rounded-lg border border-gray-200 px-5 py-4 text-left hover:border-purple-400 hover:bg-purple-50 disabled:opacity-50'
            >
              <span className='font-medium text-gray-900'>{pkg.label}</span>
              <span className='text-sm text-gray-500'>{pkg.solPrice} SOL</span>
            </button>
          ))}
        </div>
      )}
      {status && (
        <p className='rounded-lg bg-gray-50 px-4 py-2 text-sm text-gray-700'>
          {status}
        </p>
      )}
    </div>
  );
}
