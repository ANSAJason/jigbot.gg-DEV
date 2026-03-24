jigbot-selfcustody-azure-phase1b - Architecture

Overview
- Purpose: provide an approvals workflow for withdrawals requiring multi-person approval before signing and settlement.
- Stack: Node + TypeScript, Discord.js v14, Express (health + control endpoints), Prisma + PostgreSQL.

Core components
- Discord bot (src/index.ts + src/discord/*): receives slash commands and button interactions.
- Services (src/services): business logic for withdrawals, pricing, approvals, and DB access.
- Prisma/Postgres: persistent storage for Transaction, ApprovalRequest, ApprovalAction.

Flows
- Withdraw flow:
  1. User issues /withdraw command.
  2. requestWithdrawal() in services/withdraw.ts creates a Transaction with status pending_approval if USD value > threshold (env: APPROVAL_THRESHOLD_USD).
  3. handler.ts posts an approval message with Approve/Reject buttons into the configured channel and creates an ApprovalRequest record.
  4. Approvers click Approve/Reject buttons; handler.ts records actions via services/approvals.ts and updates counts.
  5. Once approve count >= required, transaction status is set to approved (DB).
  6. Signing & settlement (Phase 2/3): an out-of-band signer picks up approved transactions, signs them and broadcasts to the network. This repo includes a local signer stub (src/services/signer.ts) that simulates signing and marks transactions as signed and then settled.

Important env vars
- DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID
- APPROVER_ROLE_NAME, APPROVAL_CHANNEL_ID, APPROVAL_THRESHOLD_USD, APPROVALS_REQUIRED
- DATABASE_URL (Postgres)
- COINGECKO_API_KEY (optional)
- RPC endpoints (placeholders for later integration): SOLANA_RPC, ETHEREUM_RPC, BSC_RPC, XRPL_RPC, XRPL_SHARED_ADDRESS

Dev notes
- Use the included docker-compose.yml in the project root `C:\\Users\\Jason.Wright\\Jigbot.GG\\jigbot.gg DEV\\jigbot.gg` to spin up Postgres for local development.
- Run Prisma migrations from the project root (`npm run prisma:generate` then `npm run prisma:migrate`).
- Use `/process-approved` HTTP endpoint (dev-only) to trigger the signer stub.

Brand assets and legacy project copies
- Historical project versions and the brand kits are stored under `Resources/` in the workspace root. The brand kit manifest and placeholders are in `Resources/jigbot_brand_kit/brand_kit/logos`.

Security notes
- Never store private keys in the repo. Plan to use Azure Key Vault or an HSM for signing in production.
- Approval channel and approver roles are human gates — ensure only trusted staff have approval role.
