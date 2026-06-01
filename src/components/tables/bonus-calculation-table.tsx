"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/tables/data-table";
import { formatCurrency, formatHours } from "@/lib/utils";

export type BonusCalculationRow = {
  month: string;
  employee: string;
  employeeCode: string;
  primarySector: string;
  workedSector: string;
  hours: number;
  days: number;
  amount: number;
  rule: string;
};

const columns: ColumnDef<BonusCalculationRow>[] = [
  { accessorKey: "month", header: "Month" },
  {
    accessorKey: "employee",
    header: "Employee",
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.employee}</div>
        <div className="text-xs text-muted-foreground">{row.original.employeeCode}</div>
      </div>
    )
  },
  { accessorKey: "primarySector", header: "Primary Sector" },
  { accessorKey: "workedSector", header: "Worked Sector" },
  { accessorKey: "hours", header: "External Hours", cell: ({ row }) => formatHours(row.original.hours) },
  { accessorKey: "days", header: "External Days" },
  { accessorKey: "rule", header: "Rule Applied" },
  { accessorKey: "amount", header: "Bonus", cell: ({ row }) => formatCurrency(row.original.amount) }
];

export function BonusCalculationTable({ data }: { data: BonusCalculationRow[] }) {
  return <DataTable columns={columns} data={data} searchPlaceholder="Search bonus records" />;
}
