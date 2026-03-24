
import 'dotenv/config';
import { REST, Routes, SlashCommandBuilder } from 'discord.js';

const token = process.env.DISCORD_TOKEN!;
const clientId = process.env.DISCORD_CLIENT_ID!;
const guildId = process.env.DISCORD_GUILD_ID; // optional

const commands = [
  new SlashCommandBuilder().setName('balance').setDescription('Show your balance')
    .addStringOption(o => o.setName('asset').setDescription('Asset ticker (optional)').setRequired(false)),

  new SlashCommandBuilder().setName('deposit').setDescription('Get a deposit address (sent via DM)')
    .addStringOption(o => o.setName('asset').setDescription('Asset ticker (SOL,BTC,ETH,USDC,USDT,...)').setRequired(true))
    .addStringOption(o => o.setName('chain').setDescription('Optional chain (SOL,ETH,BSC,BTC,LTC,XRP)').setRequired(false)),

  new SlashCommandBuilder().setName('withdraw').setDescription('Withdraw to an external address (0.5% fee + network fees)')
    .addStringOption(o => o.setName('asset').setDescription('Asset ticker').setRequired(true))
    .addNumberOption(o => o.setName('amount').setDescription('Amount to withdraw').setRequired(true))
    .addStringOption(o => o.setName('address').setDescription('Destination address').setRequired(true))
    .addStringOption(o => o.setName('memo').setDescription('Memo / Tag (XRP)').setRequired(false)),

  new SlashCommandBuilder().setName('tip').setDescription('Tip another user (free)')
    .addUserOption(o => o.setName('user').setDescription('Recipient').setRequired(true))
    .addNumberOption(o => o.setName('amount').setDescription('Amount').setRequired(true))
    .addStringOption(o => o.setName('asset').setDescription('Asset ticker').setRequired(true)),

  new SlashCommandBuilder().setName('history').setDescription('Show recent transactions')
    .addIntegerOption(o => o.setName('limit').setDescription('How many').setRequired(false)),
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
