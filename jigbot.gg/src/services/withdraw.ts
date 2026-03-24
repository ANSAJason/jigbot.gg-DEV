import { prisma } from './db.js';
import { usdPrice } from './price.js';

export async function requestWithdrawal(params: { assetRaw: string; amount: number; toAddress: string; memoOrTag?: string; }) {
  const feeBps = Number(process.env.FEE_BPS ?? '50');
  const minUsd = Number(process.env.MIN_USD ?? '0.50');
  const approvalThreshold = Number(process.env.APPROVAL_THRESHOLD_USD ?? '1000');
  const asset = params.assetRaw.toUpperCase();
  const sym = asset.endsWith('USDC') ? 'USDC' : asset.endsWith('USDT') ? 'USDT' : asset;
  const price = await usdPrice(sym);
  const usd = params.amount * price;
  if (usd < minUsd) throw new Error(`Minimum is $${minUsd.toFixed(2)}.`);
  const feeAmount = params.amount * (feeBps / 10000);
  const status = usd > approvalThreshold ? 'pending_approval' : 'approved';
  return prisma.transaction.create({
    data: {
      type: 'withdrawal',
      status,
      asset,
      amount: params.amount as any,
      feeAmount: feeAmount as any,
      networkFee: 0 as any,
      toAddress: params.toAddress,
      memoOrTag: params.memoOrTag,
      usdValue: usd as any,
    }
  });
}
