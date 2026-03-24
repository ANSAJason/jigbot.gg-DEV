
import type { Message } from 'discord.js';
import { credit, debit } from '../lib/ledger.js';

export async function tipCmd(msg: Message, args: string[]) {
  const mention = msg.mentions.users.first();
  const [amountRaw, assetRaw] = args.filter(a => !a.startsWith('<@'));
  if (!mention || !amountRaw || !assetRaw) {
    return msg.reply('Usage: $tip @user AMOUNT ASSET');
  }
  const amt = parseFloat(amountRaw);
  const asset = assetRaw.toUpperCase();
  debit(msg.author.id, asset, amt);
  credit(mention.id, asset, amt);
  await msg.channel.send(`✅ ${msg.author.username} tipped ${mention.username} ${amt} ${asset}`);
}
