
# jigbot.gg — Phase 2 (Deposit Address Provisioning + XRP-A)

This pack implements **deposit address provisioning** with:
- Per-user deposit addresses on non-XRP chains (placeholders until chain provisioners are wired)
- XRP-A shared address + per-user **random unique destination tags**
- Deposit instructions delivered via **DM**

## Important
- In WaaS mode, set `WAAS_XRPL_SHARED_ADDRESS` once your provider gives the shared XRP receiving address.
- In self-custody mode, set `XRPL_SHARED_ADDRESS`.

## Setup
1) `cp .env.example .env`
2) `npm i`
3) `npm run prisma:generate`
4) `npm run prisma:migrate`
5) `npm run commands:register`
6) `npm run dev`

## Next
- Phase 2.5: wire real address provisioners per chain (WaaS API or self-custody derivation)
- Phase 2.6: deposit watchers/webhooks to credit ledger
