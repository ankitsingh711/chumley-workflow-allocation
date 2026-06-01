import { Download } from "lucide-react";
import { RoleCode } from "@prisma/client";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/server/auth/permissions";

const reports = [
  {
    type: "employee-bonus",
    title: "Employee Bonus Report",
    description: "Monthly external-sector hours, days, applied rule, and bonus amount by employee."
  },
  {
    type: "sector-utilization",
    title: "Sector Utilization Report",
    description: "Worked hours by destination sector with primary versus cross-sector flags."
  },
  {
    type: "sgm-utilization",
    title: "SGM Utilization Report",
    description: "Timesheet activity grouped around worked SGM dimensions."
  },
  {
    type: "division-utilization",
    title: "Division Utilization Report",
    description: "Timesheet activity grouped around worked division dimensions."
  },
  {
    type: "cross-sector",
    title: "Cross-Sector Work Report",
    description: "All approved and submitted logs where worked sector differs from primary sector."
  },
  {
    type: "monthly-hours",
    title: "Monthly Hours Report",
    description: "Employee work log history with hours, sector, SGM, division, and status."
  }
];

export default async function ReportsPage() {
  await requireRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);

  return (
    <>
      <PageHeader title="Reports" description="Export operational and bonus reports as CSV, Excel, or PDF files." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((report) => (
          <Card key={report.type}>
            <CardHeader>
              <CardTitle>{report.title}</CardTitle>
              <CardDescription>{report.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <a href={`/api/reports/${report.type}?format=csv`}>
                  <Download />
                  CSV
                </a>
              </Button>
              <Button asChild variant="outline" size="sm">
                <a href={`/api/reports/${report.type}?format=xlsx`}>
                  <Download />
                  Excel
                </a>
              </Button>
              <Button asChild variant="outline" size="sm">
                <a href={`/api/reports/${report.type}?format=pdf`}>
                  <Download />
                  PDF
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
