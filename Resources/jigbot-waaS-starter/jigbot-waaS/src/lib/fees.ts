
import { Decimals, Asset } from '../config/assets.js';

export function applyDepositFee(asset: Asset, amount: number) {
  // 1% platform fee on deposits
  return amount * 0.99;
}

export function applyWithdrawalFee(asset: Asset, amount: number) {
  // 1% platform fee on withdrawals
  return amount * 0.99;
}
