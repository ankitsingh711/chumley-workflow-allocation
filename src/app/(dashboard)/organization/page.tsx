import { RoleCode } from "@prisma/client";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrganizationRepository } from "@/server/repositories/organization.repository";
import { requireRole } from "@/server/auth/permissions";

const organization = new OrganizationRepository();

export default async function OrganizationPage() {
  await requireRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  const divisions = await organization.hierarchy();

  return (
    <>
      <PageHeader title="Organization" description="Division, SGM, and sector hierarchy used by employee assignments and worked-sector reporting." />
      <div className="grid gap-4 lg:grid-cols-2">
        {divisions.map((division) => (
          <Card key={division.id}>
            <CardHeader>
              <CardTitle>{division.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {division.sgms.map((sgm) => (
                <div key={sgm.id} className="rounded-md border p-4">
                  <div className="mb-3 text-sm font-semibold">{sgm.name}</div>
                  <div className="flex flex-wrap gap-2">
                    {sgm.sectors.map((sector) => (
                      <Badge key={sector.id} variant="secondary">
                        {sector.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
