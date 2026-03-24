
import 'dotenv/config';
import { REST, Routes, SlashCommandBuilder } from 'discord.js';

const token = process.env.DISCORD_TOKEN!;
const clientId = process.env.DISCORD_CLIENT_ID!;
const guildId = process.env.DISCORD_GUILD_ID; // optional

const commands = [
  new SlashCommandBuilder().setName('deposit').setDescription('Get a deposit address (sent via DM)')
    .addStringOption(o => o.setName('asset').setDescription('Asset (e.g., SOL, BTC, ETH, XRP, solusdc, ethusdt, bnbusdc)').setRequired(true)),

  new SlashCommandBuilder().setName('withdraw').setDescription('Withdraw (Phase 3)')
    .addStringOption(o => o.setName('asset').setDescription('Asset (e.g., SOL, BTC, ETH, XRP, solusdc, ethusdt, bnbusdc)').setRequired(true))
    .addNumberOption(o => o.setName('amount').setDescription('Amount').setRequired(true))
    .addStringOption(o => o.setName('address').setDescription('Destination address').setRequired(true))
    .addStringOption(o => o.setName('memo').setDescription('Memo/Tag for XRP (optional)').setRequired(false)),
].map(c => c.toJSON());

const rest = new REST({ version: '10' }).setToken(token);

(async () => {
  if (guildId) {
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
    console.log('Registered guild commands');
  } else {
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    console.log('Registered global commands');
  }
})();
