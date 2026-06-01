import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export class EmployeeRepository {
  async list(params?: { query?: string; status?: string; take?: number; skip?: number }) {
    const where: Prisma.EmployeeWhereInput = {
      ...(params?.status ? { status: params.status as never } : {}),
      ...(params?.query
        ? {
            OR: [
              { name: { contains: params.query, mode: "insensitive" } },
              { email: { contains: params.query, mode: "insensitive" } },
              { employeeCode: { contains: params.query, mode: "insensitive" } },
              { designation: { contains: params.query, mode: "insensitive" } }
            ]
          }
        : {})
    };

    const [items, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        skip: params?.skip ?? 0,
        take: params?.take ?? 25,
        orderBy: { createdAt: "desc" },
        include: {
          primaryDivision: true,
          primarySgm: true,
          primarySector: true,
          user: { include: { roles: { include: { role: true } } } }
        }
      }),
      prisma.employee.count({ where })
    ]);

    return { items, total };
  }

  async active() {
    return prisma.employee.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
      include: { primarySector: true, primarySgm: true, primaryDivision: true }
    });
  }

  async create(data: Prisma.EmployeeUncheckedCreateInput) {
    return prisma.employee.create({ data });
  }

  async findById(id: string) {
    return prisma.employee.findUnique({
      where: { id },
      include: {
        primaryDivision: true,
        primarySgm: true,
        primarySector: true,
        assignments: { include: { targetSector: true }, orderBy: { startDate: "desc" } }
      }
    });
  }

  async countActive() {
    return prisma.employee.count({ where: { status: "ACTIVE" } });
  }
}
