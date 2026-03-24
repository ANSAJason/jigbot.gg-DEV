
# jigbot.gg — Phase 2.1 (Stablecoin Monikers + XRP-A)

## Stablecoin monikers (required)
- Solana: `solusdc`, `solusdt`
- Ethereum: `ethusdc`, `ethusdt`
- BNB Smart Chain: `bnbusdc`, `bnbusdt`

`USDC` and `USDT` **without** a moniker are rejected to prevent chain confusion.

## XRP-A deposits
- Shared XRP address + **random unique destination tag** per user

## Deposit delivery
- Deposit instructions are DM’d to the user.

## Setup
1) `cp .env.example .env`
2) `npm i`
3) `npm run prisma:generate`
4) `npm run prisma:migrate`
5) `npm run commands:register`
6) `npm run dev`
