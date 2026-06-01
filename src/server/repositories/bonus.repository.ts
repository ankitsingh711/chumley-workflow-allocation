import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export class BonusRepository {
  async rules() {
    return prisma.bonusRule.findMany({
      orderBy: [{ metric: "asc" }, { minValue: "asc" }]
    });
  }

  async activeRules(month: Date) {
    return prisma.bonusRule.findMany({
      where: {
        isActive: true,
        effectiveFrom: { lte: month },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: month } }]
      },
      orderBy: [{ metric: "asc" }, { minValue: "asc" }]
    });
  }

  async createRule(data: Prisma.BonusRuleCreateInput) {
    return prisma.bonusRule.create({ data });
  }

  async calculations(month?: Date) {
    return prisma.bonusCalculation.findMany({
      where: month ? { month } : undefined,
      orderBy: [{ month: "desc" }, { bonusAmount: "desc" }],
      include: {
        employee: true,
        primarySector: true,
        workedSector: true,
        bonusRule: true
      }
    });
  }
}
