
import type { Message } from 'discord.js';
import { getBalance } from '../lib/ledger.js';

export async function balanceCmd(msg: Message, args: string[]) {
  const asset = (args[0] ?? 'SOL').toUpperCase();
  const bal = getBalance(msg.author.id, asset);
  await msg.reply(`💰 Balance for ${asset}: ${bal}`);
}
