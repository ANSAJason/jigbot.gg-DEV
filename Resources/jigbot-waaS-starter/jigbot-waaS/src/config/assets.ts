
export type Chain = 'SOL' | 'BTC' | 'LTC' | 'XRP' | 'ETH' | 'BSC';
export type Asset = 'SOL' | 'BTC' | 'LTC' | 'XRP' | 'ETH' | 'BNB' | 'USDC' | 'USDT';

export const Supported: Record<Chain, { native: Asset; stables?: Asset[] }> = {
  SOL: { native: 'SOL', stables: ['USDC','USDT'] },
  BTC: { native: 'BTC' },
  LTC: { native: 'LTC' },
  XRP: { native: 'XRP' },
  ETH: { native: 'ETH', stables: ['USDC','USDT'] },
  BSC: { native: 'BNB', stables: ['USDC','USDT'] },
};

// Contract/mint addresses — FILL THESE for mainnet before production.
export const TokenAddresses = {
  SOL: {
    USDC_MINT: '<<SOL_USDC_MINT_ADDRESS>>',
    USDT_MINT: '<<SOL_USDT_MINT_ADDRESS>>',
  },
  ETH: {
    USDC: '<<ETH_USDC_CONTRACT>>',
    USDT: '<<ETH_USDT_CONTRACT>>',
  },
  BSC: {
    USDC: '<<BSC_USDC_CONTRACT>>',
    USDT: '<<BSC_USDT_CONTRACT>>',
  }
} as const;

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
