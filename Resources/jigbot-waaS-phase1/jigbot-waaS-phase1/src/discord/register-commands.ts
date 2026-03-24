
import 'dotenv/config';
import { REST, Routes, SlashCommandBuilder } from 'discord.js';

const token = process.env.DISCORD_TOKEN!;
const clientId = process.env.DISCORD_CLIENT_ID!;
const guildId = process.env.DISCORD_GUILD_ID; // optional

const commands = [
  new SlashCommandBuilder().setName('balance').setDescription('Show your balance')
    .addStringOption(o => o.setName('asset').setDescription('Asset ticker (optional)').setRequired(false)),

  new SlashCommandBuilder().setName('deposit').setDescription('Get a deposit address / instructions')
    .addStringOption(o => o.setName('asset').setDescription('Asset ticker (SOL,BTC,ETH,USDC,USDT,...)').setRequired(true)),

  new SlashCommandBuilder().setName('withdraw').setDescription('Withdraw to an external address (0.5% fee + network fees)')
    .addStringOption(o => o.setName('asset').setDescription('Asset ticker').setRequired(true))
    .addNumberOption(o => o.setName('amount').setDescription('Amount to withdraw').setRequired(true))
    .addStringOption(o => o.setName('address').setDescription('Destination address').setRequired(true))
    .addStringOption(o => o.setName('memo').setDescription('Memo / Tag (XRP)').setRequired(false)),

  new SlashCommandBuilder().setName('tip').setDescription('Tip another user (free)')
    .addUserOption(o => o.setName('user').setDescription('Recipient').setRequired(true))
    .addNumberOption(o => o.setName('amount').setDescription('Amount').setRequired(true))
    .addStringOption(o => o.setName('asset').setDescription('Asset ticker').setRequired(true)),

  new SlashCommandBuilder().setName('airdrop').setDescription('Airdrop to mentioned users (free)')
    .addNumberOption(o => o.setName('total').setDescription('Total amount').setRequired(true))
    .addStringOption(o => o.setName('asset').setDescription('Asset ticker').setRequired(true))
    .addStringOption(o => o.setName('mentions').setDescription('Space-separated user mentions').setRequired(true)),

  new SlashCommandBuilder().setName('redpacket').setDescription('Create or claim a red packet')
    .addSubcommand(sc => sc.setName('create').setDescription('Create a red packet')
      .addNumberOption(o => o.setName('total').setDescription('Total amount').setRequired(true))
      .addStringOption(o => o.setName('asset').setDescription('Asset ticker').setRequired(true))
      .addIntegerOption(o => o.setName('claims').setDescription('Number of claims').setRequired(true))
      .addStringOption(o => o.setName('mode').setDescription('equal|random').setRequired(false))
      .addIntegerOption(o => o.setName('expiry_minutes').setDescription('Expiry minutes').setRequired(false))
    )
    .addSubcommand(sc => sc.setName('claim').setDescription('Claim a red packet')
      .addStringOption(o => o.setName('id').setDescription('Packet ID').setRequired(true))
    ),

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
