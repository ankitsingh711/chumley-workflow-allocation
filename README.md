# Workforce Allocation & Bonus Management System

Production-ready Next.js application for tracking workforce allocation, cross-sector utilization, timesheet approvals, and configurable bonus calculations.

## Stack

- Next.js 15 App Router, TypeScript, Tailwind CSS
- shadcn-style UI primitives, React Hook Form, Zod
- TanStack Table, Recharts, Zustand
- Next.js Server Actions and REST APIs
- PostgreSQL, Prisma ORM, Auth.js/NextAuth
- JWT sessions, protected routes, RBAC
- Docker, Docker Compose, CI-ready GitHub Actions

## Features

- Division -> SGM -> Sector hierarchy.
- Employee management with primary assignment and salary information.
- Temporary cross-sector assignments.
- Daily timesheet submission with automatic hour calculation.
- Approval workflow: draft, submitted, approved, rejected, changes requested.
- Configurable bonus rules based on external-sector hours or days.
- Monthly bonus calculation records with applied rule and amount.
- Admin, HR, manager, and employee dashboards.
- Reports with CSV, Excel, and PDF export.
- Audit logging for login, seed, and bonus calculation activity.

## Demo Users

After seeding:

| Role | Email | Password |
| --- | --- | --- |
| Super Admin | `admin@workforce.local` | `Password123!` |
| HR Admin | `hr@workforce.local` | `Password123!` |
| Sector Manager | `manager@workforce.local` | `Password123!` |
| Employee | `john@workforce.local` | `Password123!` |

## Quick Start

```bash
cd /Users/ankitsingh/Aspect/workforce-allocation
cp .env.example .env
npm install
npm run prisma:generate
docker compose up -d db
npm run prisma:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## Project Structure

```text
src/app/(auth)                 Login, forgot password, reset password
src/app/(dashboard)            Protected dashboard and business pages
src/app/api                    REST API routes
src/components/forms           Server Action backed forms
src/components/tables          TanStack Table components
src/components/dashboard       Dashboard cards and charts
src/components/layout          Sidebar, header, theme, sign out
src/components/ui              shadcn-style UI primitives
src/lib/validations            Zod schemas
src/server/actions             Server Actions
src/server/repositories        Prisma repository layer
src/server/services            Business service layer
prisma/schema.prisma           Database schema
prisma/seed.ts                 Initial hierarchy, users, employees, rules, sample data
```

## Database Models

Implemented Prisma models:

- `User`, `Role`, `UserRole`
- `Division`, `Sgm`, `Sector`
- `Employee`
- `Assignment`
- `Timesheet`
- `Approval`
- `BonusRule`
- `BonusCalculation`
- `AuditLog`
- Auth.js support: `Account`, `Session`, `VerificationToken`

The schema includes unique constraints, relationship constraints, and reporting indexes.

## Pages

- `/login`
- `/forgot-password`
- `/reset-password/[token]`
- `/dashboard`
- `/employees`
- `/assignments`
- `/timesheets`
- `/approvals`
- `/bonus/rules`
- `/bonus/calculations`
- `/organization`
- `/reports`

## API Routes

```text
GET/POST /api/employees
GET/POST /api/assignments
GET/POST /api/timesheets
POST     /api/approvals/[id]
POST     /api/bonus/calculate
GET      /api/reports/[type]?format=json|csv|xlsx|pdf
GET/POST /api/auth/[...nextauth]
```

## Bonus Engine

Run from `/bonus/calculations` or:

```bash
curl -X POST http://localhost:3000/api/bonus/calculate \
  -H "content-type: application/json" \
  -d '{"month":"2026-05-01"}'
```

Only approved timesheets are used. A timesheet qualifies when the worked sector differs from the employee's primary sector.

## Reports

Available report types:

- `employee-bonus`
- `sector-utilization`
- `sgm-utilization`
- `division-utilization`
- `cross-sector`
- `monthly-hours`

Example:

```bash
curl "http://localhost:3000/api/reports/employee-bonus?format=csv"
```

## Validation

```bash
npm run typecheck
npm run build
```

## Docker

```bash
docker compose up --build
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment steps.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full architecture, folder structure, service layer, repository layer, auth flow, API surface, and reporting design.
