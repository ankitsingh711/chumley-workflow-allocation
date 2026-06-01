# Deployment Guide

## Environment

Create production environment variables:

```bash
DATABASE_URL="postgresql://user:password@host:5432/workforce_allocation?schema=public"
AUTH_SECRET="generate-a-strong-secret"
AUTH_URL="https://your-domain.example"
NEXT_PUBLIC_APP_NAME="Workforce Allocation"
PASSWORD_RESET_TTL_MINUTES="30"
```

Generate `AUTH_SECRET` with:

```bash
openssl rand -base64 32
```

## Local Docker

```bash
cp .env.example .env
docker compose up --build
```

In a second terminal:

```bash
docker compose exec app npx prisma migrate deploy
docker compose exec app npm run db:seed
```

Then open `http://localhost:3000`.

## Non-Docker Deployment

```bash
npm ci
npm run prisma:generate
npm run prisma:deploy
npm run build
npm run start
```

Seed initial roles, hierarchy, users, demo employees, bonus rules, and sample timesheets:

```bash
npm run db:seed
```

## CI/CD

The included GitHub Actions workflow runs:

```bash
npm ci
npm run prisma:generate
npm run typecheck
npm run build
```

Recommended deployment stages:

1. Install dependencies with `npm ci`.
2. Generate Prisma client.
3. Run typecheck and build.
4. Deploy app image or build artifact.
5. Run `npx prisma migrate deploy` against the production database.
6. Run seed only for first-time environments or controlled demo environments.

## Database

PostgreSQL 16 is used in `docker-compose.yml`. Managed PostgreSQL providers work as long as `DATABASE_URL` points to the target database.

Backups should include:

- `users`, `roles`, `user_roles`
- organization hierarchy tables
- employee assignment and timesheet tables
- bonus rules and calculations
- audit logs

## Security Notes

- Replace all default demo passwords before production use.
- Use a strong `AUTH_SECRET`.
- Run behind HTTPS.
- Restrict database access to the app runtime and deployment jobs.
- Connect password reset delivery to a real email provider before external rollout.
