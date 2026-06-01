import { prisma } from "@/lib/prisma";

export type ReportType =
  | "employee-bonus"
  | "sector-utilization"
  | "sgm-utilization"
  | "division-utilization"
  | "cross-sector"
  | "monthly-hours";

export class ReportService {
  async rows(type: ReportType) {
    switch (type) {
      case "employee-bonus": {
        const rows = await prisma.bonusCalculation.findMany({
          include: { employee: true, primarySector: true, workedSector: true, bonusRule: true },
          orderBy: [{ month: "desc" }, { bonusAmount: "desc" }]
        });
        return rows.map((row) => ({
          month: row.month.toISOString().slice(0, 7),
          employee: row.employee.name,
          employeeId: row.employee.employeeCode,
          primarySector: row.primarySector.name,
          workedSector: row.workedSector?.name ?? "Multiple sectors",
          externalHours: Number(row.externalSectorHours),
          externalDays: row.externalSectorDays,
          bonusAmount: Number(row.bonusAmount),
          rule: row.bonusRule?.name ?? "No rule"
        }));
      }
      case "cross-sector":
      case "sector-utilization":
      case "sgm-utilization":
      case "division-utilization":
      case "monthly-hours": {
        const rows = await prisma.timesheet.findMany({
          include: {
            employee: { include: { primarySector: true } },
            divisionWorked: true,
            sgmWorked: true,
            sectorWorked: true
          },
          orderBy: { workDate: "desc" }
        });
        return rows.map((row) => ({
          date: row.workDate.toISOString().slice(0, 10),
          employee: row.employee.name,
          employeeId: row.employee.employeeCode,
          primarySector: row.employee.primarySector.name,
          workedDivision: row.divisionWorked.name,
          workedSgm: row.sgmWorked.name,
          workedSector: row.sectorWorked.name,
          isCrossSector: row.employee.primarySectorId !== row.sectorWorkedId,
          hours: Number(row.totalHours),
          status: row.status
        }));
      }
    }
  }

  toCsv(rows: Record<string, unknown>[]) {
    if (!rows.length) return "";
    const headers = Object.keys(rows[0]);
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    return [headers.join(","), ...rows.map((row) => headers.map((header) => escape(row[header])).join(","))].join("\n");
  }
}
