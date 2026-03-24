
import { prisma } from '../db/prisma.js';
import { StablecoinMonikers, Allowlist, Asset, Chain } from '../config/assets.js';

export type ParsedAsset = { asset: Asset; chain?: Chain };

function parseAsset(raw: string): ParsedAsset {
  const u = raw.toUpperCase();

  // Stablecoin monikers
  const m = StablecoinMonikers[u];
  if (m) return { asset: m.asset, chain: m.chain };

  // Base assets
  if (['SOL','BTC','LTC','XRP','ETH','BNB'].includes(u)) return { asset: u as Asset };

  // Generic stablecoin tickers require explicit chain
  if (u === 'USDC' || u === 'USDT') {
    throw new Error('USDC/USDT require a chain moniker. Use solusdc/solusdt, ethusdc/ethusdt, or bnbusdc/bnbusdt.');
  }

  throw new Error('Unsupported asset');
}

function randomTag(): string {
  const n = int(1_000_000 + Math.random() * 9_000_000_000);
  return String(n);
}

function int(x: number) { return Math.floor(x); }

export async function getOrCreateDeposit(discordUserId: string, assetRaw: string) {
  const parsed = parseAsset(assetRaw);
  const user = await prisma.user.upsert({ where: { discordUserId }, update: {}, create: { discordUserId } });

  // XRP-A: shared address + random unique destination tag
  if (parsed.asset === 'XRP') {
    const existing = await prisma.walletAccount.findFirst({ where: { userId: user.id, chain: 'XRP' } });
    if (existing?.memoOrTag) return { chain: 'XRP', asset: 'XRP', address: existing.address, memoOrTag: existing.memoOrTag };

    const shared = process.env.WAAS_XRPL_SHARED_ADDRESS || process.env.XRPL_SHARED_ADDRESS;
    if (!shared) throw new Error('XRPL shared address not configured yet. (WaaS will provide)');

    for (let i = 0; i < 12; i++) {
      const tag = String(Math.floor(100000 + Math.random()*9000000000));
      try {
        const wa = await prisma.walletAccount.create({ data: { userId: user.id, chain: 'XRP', asset: 'XRP', address: shared, memoOrTag: tag } });
        return { chain: 'XRP', asset: 'XRP', address: wa.address, memoOrTag: wa.memoOrTag };
      } catch { /* retry */ }
    }
    throw new Error('Could not allocate unique destination tag');
  }

  // Stablecoins with monikers: use parsed.chain
  if (parsed.asset === 'USDC' || parsed.asset === 'USDT') {
    const chain = parsed.chain!;
    const existing = await prisma.walletAccount.findFirst({ where: { userId: user.id, chain, asset: parsed.asset } });
    if (existing) return { chain, asset: parsed.asset, address: existing.address, memoOrTag: existing.memoOrTag };

    const addr = `${chain}_${parsed.asset}_ADDRESS_PLACEHOLDER_${user.id.slice(-6)}`;
    const wa = await prisma.walletAccount.create({ data: { userId: user.id, chain, asset: parsed.asset, address: addr } });
    return { chain, asset: parsed.asset, address: wa.address };
  }

  // Other assets: one address per chain
  const chain = parsed.asset === 'BNB' ? 'BSC' : (parsed.asset as any);
  const existing = await prisma.walletAccount.findFirst({ where: { userId: user.id, chain, asset: parsed.asset } });
  if (existing) return { chain, asset: parsed.asset, address: existing.address, memoOrTag: existing.memoOrTag };

  const addr = `${chain}_${parsed.asset}_ADDRESS_PLACEHOLDER_${user.id.slice(-6)}`;
  const wa = await prisma.walletAccount.create({ data: { userId: user.id, chain, asset: parsed.asset, address: addr } });
  return { chain, asset: parsed.asset, address: wa.address };
}

export function allowlistNote(chain: Chain, asset: Asset): string | null {
  if (asset !== 'USDC' && asset !== 'USDT') return null;
  if (chain === 'SOL') return asset === 'USDC' ? `Only SPL mint ${Allowlist.SOL.USDC_MINT}` : `Only SPL mint ${Allowlist.SOL.USDT_MINT}`;
  if (chain === 'ETH') return asset === 'USDC' ? `Only ERC-20 ${Allowlist.ETH.USDC}` : `Only ERC-20 ${Allowlist.ETH.USDT}`;
  if (chain === 'BSC') return asset === 'USDC' ? `Only BEP-20 ${Allowlist.BSC.USDC}` : `Only BEP-20 ${Allowlist.BSC.USDT}`;
  return null;
}
