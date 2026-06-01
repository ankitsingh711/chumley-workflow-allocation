import { RoleCode } from "@prisma/client";
import { BonusRuleForm } from "@/components/forms/bonus-rule-form";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import { BonusRepository } from "@/server/repositories/bonus.repository";
import { requireRole } from "@/server/auth/permissions";

const bonuses = new BonusRepository();

export default async function BonusRulesPage() {
  await requireRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN]);
  const rules = await bonuses.rules();

  return (
    <>
      <PageHeader title="Bonus Rules" description="Configure hour-based or day-based bonus bands for approved work outside an employee's primary sector." />
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Create Rule</CardTitle>
            <CardDescription>Open-ended bands use a blank maximum value.</CardDescription>
          </CardHeader>
          <CardContent>
            <BonusRuleForm />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Configured Rules</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Metric</TableHead>
                  <TableHead>Band</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell className="font-medium">{rule.name}</TableCell>
                    <TableCell>{rule.metric}</TableCell>
                    <TableCell>
                      {rule.minValue} - {rule.maxValue ?? "No limit"}
                    </TableCell>
                    <TableCell>{formatCurrency(Number(rule.amount))}</TableCell>
                    <TableCell>
                      <Badge variant={rule.isActive ? "success" : "outline"}>{rule.isActive ? "Active" : "Inactive"}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
