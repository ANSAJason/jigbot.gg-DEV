
import type { Message } from 'discord.js';
import { credit, debit } from '../lib/ledger.js';

export async function airdropCmd(msg: Message, args: string[]) {
  // $airdrop AMOUNT ASSET @user1 @user2 ...
  const amount = parseFloat(args[0] ?? '0');
  const asset = (args[1] ?? '').toUpperCase();
  const targets = msg.mentions.users;
  if (!amount || !asset || targets.size === 0) {
    return msg.reply('Usage: $airdrop AMOUNT ASSET @user1 @user2 ...');
  }
  const each = amount / targets.size;
  debit(msg.author.id, asset, amount);
  for (const [, u] of targets) credit(u.id, asset, each);
  await msg.channel.send(`🎁 Airdrop: ${msg.author.username} distributed ${amount} ${asset} to ${targets.size} users.`);
}
