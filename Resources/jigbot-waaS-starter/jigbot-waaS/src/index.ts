
import 'dotenv/config';
import { Client, GatewayIntentBits } from 'discord.js';
import { handleMessage } from './message-router.js';

const prefix = process.env.COMMAND_PREFIX || '$';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages
  ]
});

client.once('ready', () => {
  console.log(`jigbot.gg online as ${client.user?.tag}`);
});

client.on('messageCreate', async (msg) => {
  try {
    if (msg.author.bot) return;
    await handleMessage(msg, prefix);
  } catch (e: any) {
    console.error('handler error', e);
    if (msg.channel && msg.channel.isTextBased()) {
      msg.reply(`❌ Error: ${e.message ?? 'unknown'}`);
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
