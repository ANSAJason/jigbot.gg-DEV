import 'dotenv/config';
import { REST, Routes, SlashCommandBuilder } from 'discord.js';
const token = process.env.DISCORD_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;
const guildId = process.env.DISCORD_GUILD_ID;
const commands = [
    new SlashCommandBuilder().setName('withdraw').setDescription('Request a withdrawal')
        .addStringOption(o => o.setName('asset').setDescription('Asset or moniker').setRequired(true))
        .addNumberOption(o => o.setName('amount').setDescription('Amount').setRequired(true))
        .addStringOption(o => o.setName('address').setDescription('Destination address').setRequired(true))
        .addStringOption(o => o.setName('memo').setDescription('Memo/Tag for XRP (optional)').setRequired(false)),
    new SlashCommandBuilder().setName('deposit').setDescription('Get a deposit address (DM)')
        .addStringOption(o => o.setName('asset').setDescription('Asset or moniker').setRequired(true)),
].map(c => c.toJSON());
const rest = new REST({ version: '10' }).setToken(token);
(async () => {
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
    console.log('✅ Registered guild commands');
})();
