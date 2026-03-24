
import type { Message } from 'discord.js';
import { Supported } from '../config/assets.js';
import { applyDepositFee } from '../lib/fees.js';
import { credit } from '../lib/ledger.js';

export async function depositCmd(msg: Message, args: string[]) {
  const asset = (args[0] ?? '').toUpperCase();
  if (!asset) return msg.reply('Usage: $deposit ASSET (e.g., $deposit SOL)');

  // Return deposit instructions
  // In production: provision address or tag (XRP), or ATA (SPL) and DM the user.
  await msg.reply(`📥 Deposit ${asset}: check your DMs for address.`);
  await msg.author.send(`Your ${asset} deposit address will appear here once configured.`);
}
