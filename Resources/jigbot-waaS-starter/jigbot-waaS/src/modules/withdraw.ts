
import type { Message } from 'discord.js';
import { applyWithdrawalFee } from '../lib/fees.js';
import { debit } from '../lib/ledger.js';

export async function withdrawCmd(msg: Message, args: string[]) {
  const [assetRaw, amountRaw, address, tagRaw] = args;
  const asset = (assetRaw ?? '').toUpperCase();
  const amount = parseFloat(amountRaw ?? '0');
  if (!asset || !amount || !address) {
    return msg.reply('Usage: $withdraw ASSET AMOUNT ADDRESS [TAG|MEMO]');
  }
  const postFee = applyWithdrawalFee(asset as any, amount);
  debit(msg.author.id, asset, amount);
  await msg.reply(`🚀 Withdrawal queued: ${amount} ${asset} → ${address}${tagRaw? ' (tag/memo '+tagRaw+')':''}. Post-fee amount: ${postFee}`);
}
