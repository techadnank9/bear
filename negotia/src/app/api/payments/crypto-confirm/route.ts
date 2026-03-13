import { stackServerApp } from '@/stack/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const user = await stackServerApp.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { signature, credits } = await request.json();

  if (!signature || typeof credits !== 'number' || credits <= 0) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  // In production: verify the Solana transaction on-chain
  // const connection = new Connection(process.env.SOLANA_RPC_URL!);
  // const confirmation = await connection.confirmTransaction(signature, "finalized");
  // if (confirmation.value.err) return error response;
  // Also verify the transfer amount and destination match expectations.

  const confirmed = await verifySolanaTransaction(signature);
  if (!confirmed) {
    return NextResponse.json(
      { error: 'Transaction not confirmed on-chain' },
      { status: 400 },
    );
  }

  // Grant negotiation credits via Stack Auth Items
  const item = await user.getItem('negotiation_credits');
  await item.increaseQuantity(credits);

  // Store transaction reference in server metadata
  const existingTxs =
    (user.serverMetadata as Record<string, unknown>)?.cryptoTransactions ?? [];
  await user.update({
    serverMetadata: {
      ...(user.serverMetadata as Record<string, unknown>),
      cryptoTransactions: [
        ...(Array.isArray(existingTxs) ? existingTxs : []),
        { signature, credits, timestamp: new Date().toISOString() },
      ],
    },
  });

  return NextResponse.json({
    success: true,
    newBalance: item.quantity + credits,
  });
}

async function verifySolanaTransaction(signature: string): Promise<boolean> {
  // TODO: Implement with @solana/web3.js
  // 1. Connect to Solana RPC
  // 2. Confirm transaction is finalized
  // 3. Verify transfer destination = treasury wallet
  // 4. Verify transfer amount matches expected SOL
  //
  // For demo purposes, return true
  if (process.env.NODE_ENV === 'development') {
    return true;
  }
  return false;
}
