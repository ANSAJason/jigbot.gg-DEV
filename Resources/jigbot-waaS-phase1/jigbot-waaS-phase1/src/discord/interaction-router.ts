
import type { ChatInputCommandInteraction } from 'discord.js';
import { MIN_USD } from '../config/assets.js';
import { enforceMinUsd } from '../services/price.js';
import { internalTransfer, getBalance, getOrCreateUser } from '../services/ledger.js';

const SUPPORTED = new Set(['SOL','BTC','LTC','XRP','ETH','BNB','USDC','USDT']);

export async function handleInteraction(i: ChatInputCommandInteraction) {
  if (!i.isChatInputCommand()) return;

  const name = i.commandName;

  if (name === 'balance') {
    const asset = (i.options.getString('asset') ?? 'USDC').toUpperCase();
    const bal = await getBalance(i.user.id, asset);
    return i.reply({ content: `💰 ${asset} balance: ${bal.toString()}`, ephemeral: true });
  }

  if (name === 'tip') {
    const user = i.options.getUser('user', true);
    const amount = i.options.getNumber('amount', true);
    const asset = i.options.getString('asset', true).toUpperCase();
    if (!SUPPORTED.has(asset)) return i.reply({ content: 'Unsupported asset', ephemeral: true });
    await enforceMinUsd(asset, amount, MIN_USD);
    const tx = await internalTransfer({ fromDiscordId: i.user.id, toDiscordId: user.id, asset, amount: amount.toString(), memo: 'tip' });
    return i.reply({ content: `✅ Tipped ${user.username} ${amount} ${asset} (tx ${tx.id})` });
  }

  if (name === 'deposit') {
    const asset = i.options.getString('asset', true).toUpperCase();
    if (!SUPPORTED.has(asset)) return i.reply({ content: 'Unsupported asset', ephemeral: true });
    // In Phase 2: provision address per chain (WaaS) or derived address (self-custody)
    return i.reply({ content: `📥 Deposit ${asset}: address provisioning will be wired in Phase 2.`, ephemeral: true });
  }

  if (name === 'withdraw') {
    const asset = i.options.getString('asset', true).toUpperCase();
    const amount = i.options.getNumber('amount', true);
    const address = i.options.getString('address', true);
    if (!SUPPORTED.has(asset)) return i.reply({ content: 'Unsupported asset', ephemeral: true });
    await enforceMinUsd(asset, amount, MIN_USD);
    // Phase 3 will: queue withdrawal, apply 0.5% fee and estimate network fee, then broadcast.
    return i.reply({ content: `🚀 Withdrawal requested: ${amount} ${asset} → ${address}. (Queued in Phase 3)`, ephemeral: true });
  }

  if (name === 'history') {
    return i.reply({ content: '📜 History will be implemented after Phase 2/3 when chain txns exist.', ephemeral: true });
  }

  if (name === 'airdrop') {
    // For MVP: parse mentions string and split evenly (Phase 1 just scaffolds)
    return i.reply({ content: '🎁 Airdrop will be implemented in Phase 1C (DB-backed).', ephemeral: true });
  }

  if (name === 'redpacket') {
    return i.reply({ content: '🧧 Red packets will be implemented in Phase 1C (DB-backed).', ephemeral: true });
  }

  return i.reply({ content: 'Unknown command', ephemeral: true });
}
