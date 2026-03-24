
# jigbot.gg — Discord Crypto Bot (Starter)

Prefix commands with `$` (e.g., `$deposit SOL`). Supports **SOL (+SPL)**, **BTC**, **LTC**, **XRP**, **ETH (+ERC‑20)**, **BNB Smart Chain (+BEP‑20)**.

Features included in this starter:
- Semi‑custodial ledger with **internal transfers (tips, airdrops, red packets) free of fees**.
- **1% flat fee** on **deposits** and **withdrawals** (plus network fees, gas, and SOL rent where applicable).
- SOL **rent/ATA creation cost** is **retained from the first SOL/SPL deposit** per user.
- Stablecoins: **USDT** and **USDC** on **Solana (SPL)**, **Ethereum (ERC‑20)**, **BNB Smart Chain (BEP‑20)**.
- `$deposit`, `$withdraw`, `$balance`, `$tip`, `$airdrop`, `$redpacket create|claim`, `$history`.

> ⚠️ **Token addresses are configurable.** This starter ships with placeholders — fill in mints/contract addresses in `src/config/assets.ts`.

## Quick Start

1. **Node 20+** and **PostgreSQL** installed.
2. `cp .env.example .env` and fill values.
3. `npm install`
4. `npm run dev`

Make sure your Discord application enables **Message Content Intent** and the bot is invited with the proper permissions.

## Fee Policy
- Deposits: credit = received_amount × (1 − 0.01) − chain_overheads (e.g., SOL rent if first SPL account).
- Withdrawals: user pays **network fee/gas**; platform takes **1%** of withdrawal amount off the top.
- Internal ledger actions (tips/airdrops/red packets): **no fee**.

## Compliance Note
You operate a semi‑custodial system; even without KYC requirements now, you may fall under money transmitter/VASP regulations. Add monitoring, sanctions screening, and Terms/Privacy before production.

## Custody: WaaS
Integrate your Wallet-as-a-Service by implementing methods in `src/chains/waas.ts` and wiring deposit webhooks to credit users.
