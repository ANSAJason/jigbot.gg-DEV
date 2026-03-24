import 'dotenv/config';

type PriceMap = Record<string, { usd: number }>;

const base = process.env.COINGECKO_BASE || 'https://api.coingecko.com/api/v3';
const ttl = parseInt(process.env.PRICE_CACHE_TTL_SECONDS || '45', 10);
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
let cache: { at: number; data: Record<string, number> } = { at: 0, data: {} };

export async function usdPrice(symbol: string): Promise<number> {
  const sym = symbol.toUpperCase();
  const now = Date.now();
  if (cache.data[sym] && (now - cache.at) < ttl * 1000) return cache.data[sym];
  const id = IDS[sym];
  if (!id) throw new Error(`No CoinGecko ID for ${sym}`);
  const url = new URL(`${base}/simple/price`);
  url.searchParams.set('ids', id);
  url.searchParams.set('vs_currencies', 'usd');
  const headers: Record<string,string> = { 'accept': 'application/json' };
  if (process.env.COINGECKO_API_KEY) headers['x-cg-pro-api-key'] = process.env.COINGECKO_API_KEY;
  const res = await fetch(url.toString(), { headers });
  if (!res.ok) throw new Error(`CoinGecko error ${res.status}`);
  const data = (await res.json()) as PriceMap;
  const usd = data[id]?.usd;
  if (!usd) throw new Error(`Missing price for ${sym}`);
  cache = { at: now, data: { ...cache.data, [sym]: usd } };
  return usd;
}
