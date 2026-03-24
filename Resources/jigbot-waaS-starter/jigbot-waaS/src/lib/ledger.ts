
// Minimal in-memory ledger placeholder. Replace with DB-backed implementation.
export type Entry = { userId: string; asset: string; delta: number; memo?: string };
const balances = new Map<string, number>();

function key(userId: string, asset: string) { return `${userId}:${asset}`; }

export function credit(userId: string, asset: string, amt: number) {
  const k = key(userId, asset);
  balances.set(k, (balances.get(k) ?? 0) + amt);
}
export function debit(userId: string, asset: string, amt: number) {
  const k = key(userId, asset);
  const cur = balances.get(k) ?? 0;
  if (cur < amt) throw new Error('Insufficient balance');
  balances.set(k, cur - amt);
}
export function getBalance(userId: string, asset: string) {
  return balances.get(key(userId, asset)) ?? 0;
}
