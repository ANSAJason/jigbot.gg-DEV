# jigbot.gg — Self-Custody on Azure (Phase 1b)

This build wires the **>$1000 = 2 approvals** workflow.

## Config baked into `.env.example`
- `APPROVER_ROLE_NAME="Jigbot Button Presser"`
- `APPROVAL_CHANNEL_ID=1470055298822574120`
- `APPROVAL_THRESHOLD_USD=1000`
- `APPROVALS_REQUIRED=2`

## Run
```bash
cp .env.example .env
npm i
npm run prisma:generate
npm run prisma:migrate
npm run commands:register
npm run dev
```
