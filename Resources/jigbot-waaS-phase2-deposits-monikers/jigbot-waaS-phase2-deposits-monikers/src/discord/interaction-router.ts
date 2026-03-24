
import type { ChatInputCommandInteraction } from 'discord.js';
import { MIN_USD } from '../config/assets.js';
import { usdPrice } from '../services/price.js';
import { getOrCreateDeposit, allowlistNote } from '../services/wallets.js';

async function enforceMinUsd(asset: string, amount: number) {
  const p = await usdPrice(asset);
  const usd = amount * p;
  if (usd < MIN_USD) throw new Error(`Minimum is $${MIN_USD.toFixed(2)} (≈ $${usd.toFixed(2)} provided)`);
}

export async function handleInteraction(i: ChatInputCommandInteraction) {
  if (!i.isChatInputCommand()) return;
  const name = i.commandName;

  if (name === 'deposit') {
    const assetRaw = i.options.getString('asset', true);
    const details = await getOrCreateDeposit(i.user.id, assetRaw);
    const note = allowlistNote(details.chain, details.asset);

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
    const assetRaw = i.options.getString('asset', true);
    // For minimum check, map monikers to underlying asset symbol for pricing
    const u = assetRaw.toUpperCase();
    const sym = (u.endsWith('USDC') ? 'USDC' : u.endsWith('USDT') ? 'USDT' : u) as string;

    const amount = i.options.getNumber('amount', true);
    const address = i.options.getString('address', true);
    await enforceMinUsd(sym, amount);
    return i.reply({ content: `🚀 Withdrawal requested: ${amount} ${assetRaw} → ${address}. (Will be queued in Phase 3)`, ephemeral: true });
  }

  return i.reply({ content: 'Command not implemented in this build.', ephemeral: true });
}
