# Workforce Allocation Architecture

## Overview

The application is a Next.js 15 App Router system for managing employee primary sector assignments, temporary cross-sector assignments, daily timesheets, approvals, and monthly bonus calculations.

It follows a layered architecture:

- Presentation: App Router pages, reusable UI components, Tailwind CSS, shadcn-style primitives, TanStack Table, Recharts, Zustand.
- Application: Server Actions and REST route handlers.
- Domain Services: business workflows such as timesheet submission, approval, dashboard aggregation, reporting, and bonus calculation.
- Persistence: Repository classes using Prisma ORM against PostgreSQL.
- Authorization: Auth.js JWT sessions and role-based access checks.

## Folder Structure

```text
workforce-allocation/
  prisma/
    schema.prisma
    seed.ts
    migrations/0001_init/migration.sql
  src/
    app/
      (auth)/
      (dashboard)/
      api/
      globals.css
      layout.tsx
      providers.tsx
    auth.ts
    components/
      dashboard/
      forms/
      layout/
      tables/
      ui/
    lib/
      validations/
      env.ts
      prisma.ts
      rbac.ts
      utils.ts
    server/
      actions/
      auth/
      repositories/
      services/
    store/
    types/
  Dockerfile
  docker-compose.yml
  README.md
  DEPLOYMENT.md
```

## Core Domain

The organization model is:

```text
Division -> SGM -> Sector
```

Employees have one primary Division, SGM, and Sector. Timesheets record where the employee actually worked. Any approved timesheet where `sectorWorkedId != employee.primarySectorId` is considered external-sector work and can qualify for bonus calculation.

## Authorization

Roles:

- `SUPER_ADMIN`: full access.
- `HR_ADMIN`: HR, employee, bonus, reporting, and approval operations.
- `SECTOR_MANAGER`: timesheet approvals, assignments, utilization visibility.
- `EMPLOYEE`: own timesheets, own assignments, own bonus calculations.

RBAC helpers live in `src/lib/rbac.ts` and server guards live in `src/server/auth/permissions.ts`.

## Service Layer

- `TimesheetService`: creates timesheets, calculates hours, transitions approval statuses.
- `BonusEngineService`: aggregates approved external-sector work by month and applies configured bonus rules.
- `DashboardService`: computes admin, HR, manager, and employee dashboard metrics.
- `ReportService`: normalizes report rows and CSV export output.

## Repository Layer

Repositories isolate Prisma access:

- `EmployeeRepository`
- `AssignmentRepository`
- `TimesheetRepository`
- `BonusRepository`
- `OrganizationRepository`

This keeps pages and route handlers from owning persistence details.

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

## Server Actions

```text
src/server/actions/auth-actions.ts
src/server/actions/employee-actions.ts
src/server/actions/assignment-actions.ts
src/server/actions/timesheet-actions.ts
src/server/actions/bonus-actions.ts
```

Server Actions power form submissions while enforcing the same role checks as APIs.

## Bonus Logic

The bonus engine:

1. Selects approved timesheets in the requested month.
2. Excludes logs worked in the employee's primary sector.
3. Excludes employees marked `bonusEligible = false`.
4. Aggregates external-sector hours and unique worked days by employee.
5. Finds all active rules effective for that month.
6. Applies the highest-value matching hour or day rule.
7. Upserts one monthly `BonusCalculation` per employee.

Default seed rules include:

- Hours: 1-20 = $100, 21-50 = $300, 51+ = $500.
- Days: 1-5 = $100, 6-10 = $250, 11+ = $500.

## Reporting

Reports are generated from normalized service rows and exported as:

- JSON
- CSV
- Excel `.xlsx`
- PDF

Available reports:

- Employee Bonus Report
- Sector Utilization Report
- SGM Utilization Report
- Division Utilization Report
- Cross-Sector Work Report
- Monthly Hours Report
