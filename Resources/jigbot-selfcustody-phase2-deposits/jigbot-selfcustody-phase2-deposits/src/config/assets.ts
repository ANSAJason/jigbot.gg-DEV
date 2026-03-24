
export type Chain = 'SOL' | 'BTC' | 'LTC' | 'XRP' | 'ETH' | 'BSC';
export type Asset = 'SOL' | 'BTC' | 'LTC' | 'XRP' | 'ETH' | 'BNB' | 'USDC' | 'USDT';

export const CONFIRMATIONS_DEFAULTS: Record<Chain, number | 'finalized'> = {
  SOL: 'finalized',
  BTC: 2,
  LTC: 6,
  XRP: 1,
  ETH: 20,
  BSC: 15,
};

export const Decimals: Record<Asset, number> = {
  SOL: 9,
  BTC: 8,
  LTC: 8,
  XRP: 6,
  ETH: 18,
  BNB: 18,
  USDC: 6,
  USDT: 6,
};

// Canonical allowlists (approved)
export const Allowlist = {
  SOL: {
    USDC_MINT: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    USDT_MINT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
  },
  ETH: {
    USDC: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    USDT: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
  },
  BSC: {
    USDC: '0x8AC76a51cc950d9822d68b83fe1ad97b32cd580d',
    USDT: '0x55d398326f99059fF775485246999027B3197955',
  }
} as const;

export const MIN_USD = 0.50;
export const FEE_BPS = 50; // 0.50%

export function chainForAsset(asset: Asset): Chain {
  switch (asset) {
    case 'SOL': return 'SOL';
    case 'BTC': return 'BTC';
    case 'LTC': return 'LTC';
    case 'XRP': return 'XRP';
    case 'ETH': return 'ETH';
    case 'BNB': return 'BSC';
    case 'USDC':
    case 'USDT':
      // stablecoins are chain-scoped during deposit; default to SOL for MVP
      return 'SOL';
    default:
      return 'SOL';
  }
}
