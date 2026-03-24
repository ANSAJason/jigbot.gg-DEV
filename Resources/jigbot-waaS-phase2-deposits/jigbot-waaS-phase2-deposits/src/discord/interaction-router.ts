
import type { ChatInputCommandInteraction } from 'discord.js';
import { MIN_USD } from '../config/assets.js';
import { usdPrice } from '../services/price.js';
import { getOrCreateDeposit, allowlistNote } from '../services/wallets.js';

const SUPPORTED = new Set(['SOL','BTC','LTC','XRP','ETH','BNB','USDC','USDT']);

async function enforceMinUsd(asset: string, amount: number) {
  const p = await usdPrice(asset);
  const usd = amount * p;
  if (usd < MIN_USD) throw new Error(`Minimum is $${MIN_USD.toFixed(2)} (≈ $${usd.toFixed(2)} provided)`);
}

export async function handleInteraction(i: ChatInputCommandInteraction) {
  if (!i.isChatInputCommand()) return;
  const name = i.commandName;

  if (name === 'deposit') {
    const asset = i.options.getString('asset', true).toUpperCase();
    const chain = i.options.getString('chain')?.toUpperCase();
    if (!SUPPORTED.has(asset)) return i.reply({ content: 'Unsupported asset', ephemeral: true });

    const details = await getOrCreateDeposit(i.user.id, asset, chain ?? undefined);
    const note = allowlistNote(details.chain as any, details.asset as any);

    try {
      let msg = `📥 Deposit ${details.asset} on ${details.chain}
Address: ${details.address}`;
      if (details.memoOrTag) msg += `
Destination Tag / Memo: ${details.memoOrTag}`;
      if (note) msg += `

Allowlist: ${note}`;
      msg += `

Minimum deposit: $${MIN_USD.toFixed(2)} USD equivalent.`;

      await i.user.send(msg);
      return i.reply({ content: '✅ I sent your deposit details via DM.', ephemeral: true });
    } catch {
      return i.reply({ content: '⚠️ I could not DM you (DMs disabled). Please enable DMs and try again.', ephemeral: true });
    }
  }

  if (name === 'withdraw') {
    const asset = i.options.getString('asset', true).toUpperCase();
    const amount = i.options.getNumber('amount', true);
    const address = i.options.getString('address', true);
    if (!SUPPORTED.has(asset)) return i.reply({ content: 'Unsupported asset', ephemeral: true });
    await enforceMinUsd(asset, amount);
    return i.reply({ content: `🚀 Withdrawal requested: ${amount} ${asset} → ${address}. (Will be queued in Phase 3)`, ephemeral: true });
  }

  if (name === 'balance') {
    return i.reply({ content: '💰 Balance (Phase 2): wiring full balance display in next step.', ephemeral: true });
  }

  if (name === 'tip') {
    return i.reply({ content: '✅ Tip is available in Phase 1 repo. Merge ledger service if needed.', ephemeral: true });
  }

  return i.reply({ content: 'Command not implemented in this Phase 2 pack.', ephemeral: true });
}
