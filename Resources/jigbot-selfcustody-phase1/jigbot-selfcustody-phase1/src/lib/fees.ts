
import { FEE_BPS } from '../config/assets.js';

export function applyBps(amount: number, bps: number) {
  return amount * (bps / 10_000);
}

export function depositFee(amount: number) {
  return applyBps(amount, FEE_BPS);
}

export function withdrawalFee(amount: number) {
  return applyBps(amount, FEE_BPS);
}
