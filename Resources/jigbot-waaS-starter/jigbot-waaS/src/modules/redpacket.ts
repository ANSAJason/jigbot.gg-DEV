
import type { Message } from 'discord.js';
import { credit, debit } from '../lib/ledger.js';

const packets = new Map<string, { creator: string; asset: string; remaining: number; claims: number }>();

export async function redpacketCmd(msg: Message, args: string[]) {
  const sub = (args[0] ?? '').toLowerCase();
  if (sub === 'create') {
    // $redpacket create TOTAL ASSET CLAIMS
    const total = parseFloat(args[1] ?? '0');
    const asset = (args[2] ?? '').toUpperCase();
    const count = parseInt(args[3] ?? '0');
    if (!total || !asset || !count) return msg.reply('Usage: $redpacket create TOTAL ASSET CLAIMS');
    const id = Math.random().toString(36).slice(2, 10);
    debit(msg.author.id, asset, total);
    packets.set(id, { creator: msg.author.id, asset, remaining: total, claims: count });
    await msg.channel.send(`🧧 Red Packet ${id} created: ${total} ${asset}, ${count} claims. Use $redpacket claim ${id}`);
  } else if (sub === 'claim') {
    const id = args[1];
    if (!id) return msg.reply('Usage: $redpacket claim ID');
    const p = packets.get(id);
    if (!p) return msg.reply('Packet not found');
    if (p.claims <= 0 || p.remaining <= 0) return msg.reply('Packet exhausted');
    const share = p.remaining / p.claims;
    p.claims -= 1; p.remaining -= share;
    credit(msg.author.id, p.asset, share);
    await msg.channel.send(`🎉 ${msg.author.username} claimed ${share} ${p.asset} from packet ${id}`);
  } else {
    await msg.reply('Usage: $redpacket create|claim');
  }
}
