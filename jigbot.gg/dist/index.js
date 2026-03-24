import 'dotenv/config';
import express from 'express';
import { Client, GatewayIntentBits } from 'discord.js';
import { handleInteraction } from './discord/handler.js';
import { processApprovedTransactions } from './services/signer.js';
const app = express();
app.get('/health', (_req, res) => res.json({ ok: true }));
// Dev-only: trigger processing of approved transactions (simulated signer)
app.post('/process-approved', async (_req, res) => {
    try {
        const processed = await processApprovedTransactions();
        return res.json({ ok: true, processedCount: processed.length, processed });
    }
    catch (e) {
        console.error('Error processing approved transactions', e);
        return res.status(500).json({ ok: false, error: e?.message ?? String(e) });
    }
});
const port = Number(process.env.PORT || '3000');
app.listen(port, () => console.log(`HTTP listening on ${port}`));
const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.once('ready', () => console.log(`jigbot.gg online as ${client.user?.tag}`));
client.on('interactionCreate', async (i) => {
    try {
        await handleInteraction(i);
    }
    catch (e) {
        console.error(e);
        if (i.isRepliable()) {
            const msg = `❌ ${e?.message ?? 'unknown error'}`;
            if (i.replied || i.deferred)
                await i.followUp({ content: msg, ephemeral: true });
            else
                await i.reply({ content: msg, ephemeral: true });
        }
    }
});
client.login(process.env.DISCORD_TOKEN);
