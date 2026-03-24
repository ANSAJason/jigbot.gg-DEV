Local development bootstrap

1. Start Postgres via Docker Compose (project root):

```bash
cd "C:\\Users\\Jason.Wright\\Jigbot.GG\\jigbot.gg DEV\\jigbot.gg"
# If you have Docker Compose (standalone):
docker-compose up -d
# Or with newer Docker Desktop (Compose V2):
docker compose up -d
```

2. Create `.env` from example and fill values (Discord tokens, DB URL):

```bash
copy .env.example .env
# Edit .env to set DISCORD_TOKEN, DISCORD_CLIENT_ID, DATABASE_URL
```

A recommended local `DATABASE_URL` if using docker-compose:

```
DATABASE_URL=postgresql://jigbot:jigbot@localhost:5432/jigbot
```

3. Install deps and generate/run Prisma migrations from the project root:

```bash
cd "C:\\Users\\Jason.Wright\\Jigbot.GG\\jigbot.gg DEV\\jigbot.gg"
npm install
npm run prisma:generate
npm run prisma:migrate
```

4. (Optional) Register commands and run bot in dev:

```bash
npm run commands:register
npm run dev
```

5. To exercise the signer stub (dev-only):
- Create/approve a withdrawal via Discord commands, then trigger the signer via HTTP:

```bash
curl -X POST http://localhost:3000/process-approved
```

This will simulate signing and mark `approved` transactions as `signed` and `settled` in the DB.

Notes about historical assets:
- Older brand kits and prior project versions live under `Resources/` for reference. Brand assets and manifest are under `Resources/jigbot_brand_kit/brand_kit/logos`.
