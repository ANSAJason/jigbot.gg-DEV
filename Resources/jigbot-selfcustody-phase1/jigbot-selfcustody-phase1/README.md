
# jigbot.gg — Phase 1 (Slash Commands + DB Ledger)

This Phase 1 repo converts jigbot.gg to **slash commands only** and adds a **PostgreSQL-backed double-entry ledger**.

## What’s in Phase 1
- Slash command registration (`npm run commands:register`)
- Interaction router with scaffolding for: /deposit /balance /withdraw /tip /airdrop /redpacket /history
- Fee engine configured to **0.5%** (50 bps)
- USD minimum enforcement **$0.50** using CoinGecko Simple Price endpoint (cached)
- Canonical allowlists for USDC/USDT across SOL/ETH/BSC (config)

## Setup
1) `cp .env.example .env` and fill `DISCORD_TOKEN`, `DISCORD_CLIENT_ID`, `DATABASE_URL`
2) `npm i`
3) `npm run prisma:generate`
4) `npm run prisma:migrate`
5) Register commands:
   - Dev guild: set `DISCORD_GUILD_ID` then `npm run commands:register`
   - Global: unset `DISCORD_GUILD_ID` then `npm run commands:register`
6) `npm run dev`

## Next Phases
- Phase 2: chain deposit provisioning + watchers/webhooks
- Phase 3: withdrawal queue + signer/broadcaster
