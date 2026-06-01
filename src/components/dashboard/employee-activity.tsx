import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatHours } from "@/lib/utils";

export function EmployeeActivity({
  bonusAmount,
  externalHours,
  timesheets,
  assignments
}: {
  bonusAmount: number;
  externalHours: number;
  timesheets: { id: string; workDate: Date; status: string; totalHours: unknown; sectorWorked: { name: string } }[];
  assignments: { id: string; startDate: Date; endDate: Date; status: string; targetSector: { name: string } }[];
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>My Bonus Earnings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-semibold">{formatCurrency(bonusAmount)}</div>
          <p className="mt-1 text-sm text-muted-foreground">{formatHours(externalHours)} logged this month</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>My Timesheets</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {timesheets.slice(0, 5).map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{item.sectorWorked.name}</div>
                <div className="text-xs text-muted-foreground">{item.workDate.toISOString().slice(0, 10)}</div>
              </div>
              <Badge variant="outline">{item.status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>My Assignments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {assignments.slice(0, 5).map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{item.targetSector.name}</div>
                <div className="text-xs text-muted-foreground">
                  {item.startDate.toISOString().slice(0, 10)} to {item.endDate.toISOString().slice(0, 10)}
                </div>
              </div>
              <Badge variant="secondary">{item.status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
