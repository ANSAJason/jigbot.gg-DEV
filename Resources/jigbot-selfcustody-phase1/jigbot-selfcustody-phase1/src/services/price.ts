
import 'dotenv/config';

type PriceMap = Record<string, { usd: number }>

const base = process.env.COINGECKO_BASE || 'https://api.coingecko.com/api/v3';
const ttl = parseInt(process.env.PRICE_CACHE_TTL_SECONDS || '45', 10);

let cache: { at: number; data: Record<string, number> } = { at: 0, data: {} };

// CoinGecko IDs for native assets
const IDS: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  BNB: 'binancecoin',
  LTC: 'litecoin',
  XRP: 'ripple',
  USDC: 'usd-coin',
  USDT: 'tether',
};

export async function usdPrice(asset: string): Promise<number> {
  const now = Date.now();
  if (cache.data[asset] && (now - cache.at) < ttl * 1000) return cache.data[asset];

  const id = IDS[asset];
  if (!id) throw new Error(`No CoinGecko ID mapped for ${asset}`);

  const url = new URL(`${base}/simple/price`);
  url.searchParams.set('ids', id);
  url.searchParams.set('vs_currencies', 'usd');

  const headers: Record<string,string> = { 'accept': 'application/json' };
  // If you use CoinGecko Pro, set header x-cg-pro-api-key
  if (process.env.COINGECKO_API_KEY) headers['x-cg-pro-api-key'] = process.env.COINGECKO_API_KEY;

  const res = await fetch(url.toString(), { headers });
  if (!res.ok) throw new Error(`CoinGecko error ${res.status}`);
  const data = (await res.json()) as PriceMap;

  const usd = data[id]?.usd;
  if (!usd) throw new Error(`CoinGecko missing USD price for ${asset}`);

  cache = { at: now, data: { ...cache.data, [asset]: usd } };
  return usd;
}

export async function enforceMinUsd(asset: string, amount: number, minUsd: number) {
  const price = await usdPrice(asset);
  const usd = amount * price;
  if (usd < minUsd) throw new Error(`Minimum is $${minUsd.toFixed(2)} (≈ $${usd.toFixed(2)} provided)`);
}
