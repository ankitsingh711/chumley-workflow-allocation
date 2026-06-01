import { TimesheetStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { monthStart } from "@/lib/utils";
import { AssignmentRepository } from "@/server/repositories/assignment.repository";
import { EmployeeRepository } from "@/server/repositories/employee.repository";
import { OrganizationRepository } from "@/server/repositories/organization.repository";

export class DashboardService {
  constructor(
    private readonly employees = new EmployeeRepository(),
    private readonly organization = new OrganizationRepository(),
    private readonly assignments = new AssignmentRepository()
  ) {}

  async admin() {
    const month = monthStart();
    const [totalEmployees, orgCounts, activeAssignments, monthlyBonus, pendingApprovals, timesheets] = await Promise.all([
      this.employees.countActive(),
      this.organization.counts(),
      this.assignments.activeCount(),
      prisma.bonusCalculation.aggregate({
        where: { month },
        _sum: { bonusAmount: true }
      }),
      prisma.timesheet.count({ where: { status: TimesheetStatus.SUBMITTED } }),
      prisma.timesheet.findMany({
        where: { workDate: { gte: month }, status: TimesheetStatus.APPROVED },
        include: {
          employee: { include: { primarySector: true } },
          sectorWorked: true
        }
      })
    ]);

    const crossSector = new Map<string, { sector: string; hours: number; days: Set<string> }>();
    for (const row of timesheets) {
      if (row.employee.primarySectorId === row.sectorWorkedId) continue;
      const current = crossSector.get(row.sectorWorked.name) ?? {
        sector: row.sectorWorked.name,
        hours: 0,
        days: new Set<string>()
      };
      current.hours += Number(row.totalHours);
      current.days.add(row.workDate.toISOString());
      crossSector.set(row.sectorWorked.name, current);
    }

    return {
      totalEmployees,
      totalDivisions: orgCounts.divisions,
      totalSgms: orgCounts.sgms,
      totalSectors: orgCounts.sectors,
      activeAssignments,
      pendingApprovals,
      monthlyBonusCost: Number(monthlyBonus._sum.bonusAmount ?? 0),
      crossSectorSummary: Array.from(crossSector.values()).map((item) => ({
        sector: item.sector,
        hours: item.hours,
        days: item.days.size
      }))
    };
  }

  async employee(employeeId: string) {
    const month = monthStart();
    const [timesheets, assignments, bonus] = await Promise.all([
      prisma.timesheet.findMany({
        where: { employeeId },
        orderBy: { workDate: "desc" },
        take: 10,
        include: { sectorWorked: true }
      }),
      prisma.assignment.findMany({
        where: { employeeId },
        orderBy: { startDate: "desc" },
        take: 5,
        include: { targetSector: true }
      }),
      prisma.bonusCalculation.findUnique({
        where: { employeeId_month: { employeeId, month } }
      })
    ]);

    const externalHours = timesheets.reduce((sum, row) => sum + Number(row.totalHours), 0);

    return {
      timesheets,
      assignments,
      bonusAmount: Number(bonus?.bonusAmount ?? 0),
      externalHours
    };
  }
}
