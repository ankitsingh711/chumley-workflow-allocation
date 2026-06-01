import { BonusMetric, type BonusRule, type Timesheet } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { monthStart } from "@/lib/utils";
import { BonusRepository } from "@/server/repositories/bonus.repository";

type TimesheetWithEmployee = Timesheet & {
  employee: { id: string; primarySectorId: string; bonusEligible: boolean };
  sectorWorked: { id: string };
};

export class BonusEngineService {
  constructor(private readonly bonuses = new BonusRepository()) {}

  private selectRule(rules: BonusRule[], hours: number, days: number) {
    const eligible = rules.filter((rule) => {
      const value = rule.metric === BonusMetric.HOURS ? hours : days;
      return value >= rule.minValue && (rule.maxValue == null || value <= rule.maxValue);
    });

    return eligible.sort((a, b) => Number(b.amount) - Number(a.amount))[0] ?? null;
  }

  async calculateMonth(inputMonth: Date, actorId?: string) {
    const month = monthStart(inputMonth);
    const nextMonth = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1));
    const rules = await this.bonuses.activeRules(month);

    const approvedExternalTimesheets = (await prisma.timesheet.findMany({
      where: {
        status: "APPROVED",
        workDate: { gte: month, lt: nextMonth }
      },
      include: {
        employee: true,
        sectorWorked: true
      }
    })) as TimesheetWithEmployee[];

    const employeeMap = new Map<
      string,
      {
        employeeId: string;
        primarySectorId: string;
        hours: number;
        days: Set<string>;
        workedSectorIds: Set<string>;
      }
    >();

    for (const row of approvedExternalTimesheets) {
      if (!row.employee.bonusEligible || row.employee.primarySectorId === row.sectorWorkedId) continue;
      const current =
        employeeMap.get(row.employeeId) ??
        {
          employeeId: row.employeeId,
          primarySectorId: row.employee.primarySectorId,
          hours: 0,
          days: new Set<string>(),
          workedSectorIds: new Set<string>()
        };

      current.hours += Number(row.totalHours);
      current.days.add(row.workDate.toISOString().slice(0, 10));
      current.workedSectorIds.add(row.sectorWorkedId);
      employeeMap.set(row.employeeId, current);
    }

    const results = [];
    for (const aggregate of employeeMap.values()) {
      const days = aggregate.days.size;
      const rule = this.selectRule(rules, aggregate.hours, days);
      const amount = rule ? Number(rule.amount) : 0;
      const workedSectorIds = Array.from(aggregate.workedSectorIds);

      const calculation = await prisma.bonusCalculation.upsert({
        where: { employeeId_month: { employeeId: aggregate.employeeId, month } },
        update: {
          externalSectorHours: aggregate.hours,
          externalSectorDays: days,
          bonusAmount: amount,
          bonusRuleId: rule?.id,
          workedSectorId: workedSectorIds.length === 1 ? workedSectorIds[0] : null,
          notes: workedSectorIds.length > 1 ? `Multiple external sectors: ${workedSectorIds.length}` : null,
          calculatedAt: new Date()
        },
        create: {
          employeeId: aggregate.employeeId,
          month,
          primarySectorId: aggregate.primarySectorId,
          workedSectorId: workedSectorIds.length === 1 ? workedSectorIds[0] : null,
          externalSectorHours: aggregate.hours,
          externalSectorDays: days,
          bonusAmount: amount,
          bonusRuleId: rule?.id,
          notes: workedSectorIds.length > 1 ? `Multiple external sectors: ${workedSectorIds.length}` : null
        },
        include: { employee: true, bonusRule: true, workedSector: true }
      });

      results.push(calculation);
    }

    await prisma.auditLog.create({
      data: {
        actorId,
        action: "CALCULATE_BONUS",
        entity: "BonusCalculation",
        metadata: { month: month.toISOString(), records: results.length }
      }
    });

    return results;
  }
}
