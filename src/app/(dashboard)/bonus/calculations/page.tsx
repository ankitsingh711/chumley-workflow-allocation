import { RoleCode } from "@prisma/client";
import { BonusCalculateForm } from "@/components/forms/bonus-calculate-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BonusCalculationTable, type BonusCalculationRow } from "@/components/tables/bonus-calculation-table";
import { hasRole } from "@/lib/rbac";
import { BonusRepository } from "@/server/repositories/bonus.repository";
import { requireSession } from "@/server/auth/permissions";

const bonuses = new BonusRepository();

export default async function BonusCalculationsPage() {
  const session = await requireSession();
  const canCalculate = hasRole(session.user.roles, [RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN]);
  const calculations = await bonuses.calculations();
  const scoped = canCalculate ? calculations : calculations.filter((row) => row.employeeId === session.user.employeeId);

  const rows: BonusCalculationRow[] = scoped.map((row) => ({
    month: row.month.toISOString().slice(0, 7),
    employee: row.employee.name,
    employeeCode: row.employee.employeeCode,
    primarySector: row.primarySector.name,
    workedSector: row.workedSector?.name ?? "Multiple sectors",
    hours: Number(row.externalSectorHours),
    days: row.externalSectorDays,
    amount: Number(row.bonusAmount),
    rule: row.bonusRule?.name ?? "No rule"
  }));

  return (
    <>
      <PageHeader title="Bonus Calculations" description="Review monthly external-sector hours, days, rule application, and bonus amounts." />
      <div className={canCalculate ? "grid gap-6 xl:grid-cols-[360px_1fr]" : "grid gap-6"}>
        {canCalculate ? (
          <Card>
            <CardHeader>
              <CardTitle>Run Bonus Engine</CardTitle>
              <CardDescription>Calculates bonus records from approved timesheets for the selected month.</CardDescription>
            </CardHeader>
            <CardContent>
              <BonusCalculateForm />
            </CardContent>
          </Card>
        ) : null}
        <BonusCalculationTable data={rows} />
      </div>
    </>
  );
}
