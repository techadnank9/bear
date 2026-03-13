import { stackServerApp } from '@/stack/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const user = await stackServerApp.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { credits, solPrice } = await request.json();

  if (
    typeof credits !== 'number' ||
    credits <= 0 ||
    typeof solPrice !== 'number'
  ) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  // In production: build a Solana transaction using @solana/web3.js
  // SystemProgram.transfer from user's wallet to treasury wallet
  // Serialize and return for the client to sign via Phantom
  //
  // const connection = new Connection(process.env.SOLANA_RPC_URL!);
  // const treasury = new PublicKey(process.env.SOLANA_TREASURY_WALLET!);
  // const transaction = new Transaction().add(
  //   SystemProgram.transfer({
  //     fromPubkey: userPublicKey,
  //     toPubkey: treasury,
  //     lamports: solPrice * LAMPORTS_PER_SOL,
  //   })
  // );

  return NextResponse.json({
    transaction: 'PLACEHOLDER_SERIALIZED_TX',
    message: `Pay ${solPrice} SOL for ${credits} negotiation credit(s)`,
  });
}
