
import type { Message } from 'discord.js';
import { z } from 'zod';
import { depositCmd } from './modules/deposit.js';
import { balanceCmd } from './modules/balance.js';
import { withdrawCmd } from './modules/withdraw.js';
import { tipCmd } from './modules/tip.js';
import { airdropCmd } from './modules/airdrop.js';
import { redpacketCmd } from './modules/redpacket.js';
import { historyCmd } from './modules/history.js';

export async function handleMessage(msg: Message, prefix: string) {
  if (!msg.content.startsWith(prefix)) return;
  const [cmd, ...args] = msg.content.slice(prefix.length).trim().split(/\s+/);
  const c = cmd.toLowerCase();

  switch (c) {
    case 'deposit':
      return depositCmd(msg, args);
    case 'balance':
      return balanceCmd(msg, args);
    case 'withdraw':
      return withdrawCmd(msg, args);
    case 'tip':
      return tipCmd(msg, args);
    case 'airdrop':
      return airdropCmd(msg, args);
    case 'redpacket':
      return redpacketCmd(msg, args);
    case 'history':
      return historyCmd(msg, args);
    default:
      return msg.reply('Commands: $deposit, $balance, $withdraw, $tip, $airdrop, $redpacket, $history');
  }
}
