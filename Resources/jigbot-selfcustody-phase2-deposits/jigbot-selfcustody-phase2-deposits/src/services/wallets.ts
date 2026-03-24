
import { prisma } from '../db/prisma.js';
import { chainForAsset, Asset, Chain, Allowlist } from '../config/assets.js';

export type DepositDetails = { chain: Chain; asset: Asset; address: string; memoOrTag?: string };

function parseAsset(a: string): Asset {
  const u = a.toUpperCase();
  if (['SOL','BTC','LTC','XRP','ETH','BNB','USDC','USDT'].includes(u)) return u as Asset;
  throw new Error('Unsupported asset');
}

function parseChain(c?: string): Chain | undefined {
  if (!c) return undefined;
  const u = c.toUpperCase();
  if (['SOL','BTC','LTC','XRP','ETH','BSC'].includes(u)) return u as Chain;
  throw new Error('Unsupported chain');
}

function randomTag(): string {
  // 7-10 digits, random unique
  const n = Math.floor(1_000_000 + Math.random() * 9_000_000_000);
  return String(n);
}

export async function getOrCreateDeposit(discordUserId: string, assetRaw: string, chainRaw?: string): Promise<DepositDetails> {
  const asset = parseAsset(assetRaw);
  let chain = parseChain(chainRaw) ?? chainForAsset(asset);

  // Stablecoins must be chain-qualified. Default: SOL.
  if ((asset === 'USDC' || asset === 'USDT') && chainRaw) {
    const c = parseChain(chainRaw);
    if (!c) throw new Error('Invalid chain');
    chain = c;
  }

  const user = await prisma.user.upsert({ where: { discordUserId }, update: {}, create: { discordUserId } });

  // XRP-A: shared address + per-user random destination tag
  if (asset === 'XRP' || chain === 'XRP') {
    const existing = await prisma.walletAccount.findFirst({ where: { userId: user.id, chain: 'XRP' } });
    if (existing?.memoOrTag) {
      return { chain: 'XRP', asset: 'XRP', address: existing.address, memoOrTag: existing.memoOrTag };
    }

    const shared = process.env.WAAS_XRPL_SHARED_ADDRESS || process.env.XRPL_SHARED_ADDRESS;
    if (!shared) {
      throw new Error('XRPL shared address not configured yet. (WaaS will provide)');
    }

    // Create tag with uniqueness enforced by @@unique([chain, memoOrTag])
    for (let i = 0; i < 10; i++) {
      const tag = randomTag();
      try {
        const wa = await prisma.walletAccount.create({
          data: { userId: user.id, chain: 'XRP', asset: 'XRP', address: shared, memoOrTag: tag }
        });
        return { chain: 'XRP', asset: 'XRP', address: wa.address, memoOrTag: wa.memoOrTag ?? undefined };
      } catch (e: any) {
        // retry on unique constraint collision
        continue;
      }
    }
    throw new Error('Could not allocate unique destination tag');
  }

  // Non-XRP chains: per-user unique address placeholder provisioned in Phase 2.5
  const existing = await prisma.walletAccount.findFirst({ where: { userId: user.id, chain, asset } });
  if (existing) return { chain, asset, address: existing.address, memoOrTag: existing.memoOrTag ?? undefined };

  // Placeholder until chain provisioners are wired.
  const addr = `${chain}_${asset}_ADDRESS_PLACEHOLDER_${user.id.slice(-6)}`;
  const wa = await prisma.walletAccount.create({ data: { userId: user.id, chain, asset, address: addr } });
  return { chain, asset, address: wa.address };
}

export function allowlistNote(chain: Chain, asset: Asset): string | null {
  if (asset !== 'USDC' && asset !== 'USDT') return null;
  if (chain === 'SOL') {
    return asset === 'USDC' ? `Only USDC mint ${Allowlist.SOL.USDC_MINT}` : `Only USDT mint ${Allowlist.SOL.USDT_MINT}`;
  }
  if (chain === 'ETH') {
    return asset === 'USDC' ? `Only USDC contract ${Allowlist.ETH.USDC}` : `Only USDT contract ${Allowlist.ETH.USDT}`;
  }
  if (chain === 'BSC') {
    return asset === 'USDC' ? `Only USDC contract ${Allowlist.BSC.USDC}` : `Only USDT contract ${Allowlist.BSC.USDT}`;
  }
  return null;
}
