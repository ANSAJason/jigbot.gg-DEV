
import 'dotenv/config';
import { Client, GatewayIntentBits } from 'discord.js';
import { handleInteraction } from './discord/interaction-router.js';

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('ready', () => {
  console.log(`jigbot.gg online as ${client.user?.tag}`);
});

client.on('interactionCreate', async (i) => {
  try {
    if (!i.isChatInputCommand()) return;
    await handleInteraction(i);
  } catch (e: any) {
    console.error(e);
    if (i.isRepliable()) {
      const msg = e?.message ?? 'unknown error';
      if (i.replied || i.deferred) await i.followUp({ content: `❌ ${msg}`, ephemeral: true });
      else await i.reply({ content: `❌ ${msg}`, ephemeral: true });
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
