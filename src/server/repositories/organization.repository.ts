import { prisma } from "@/lib/prisma";

export class OrganizationRepository {
  async hierarchy() {
    return prisma.division.findMany({
      orderBy: { name: "asc" },
      include: {
        sgms: {
          orderBy: { name: "asc" },
          include: { sectors: { orderBy: { name: "asc" } } }
        }
      }
    });
  }

  async sectors() {
    return prisma.sector.findMany({
      orderBy: [{ sgm: { division: { name: "asc" } } }, { sgm: { name: "asc" } }, { name: "asc" }],
      include: { sgm: { include: { division: true } } }
    });
  }

  async counts() {
    const [divisions, sgms, sectors] = await Promise.all([
      prisma.division.count(),
      prisma.sgm.count(),
      prisma.sector.count()
    ]);
    return { divisions, sgms, sectors };
  }
}
