"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/tables/data-table";
import { formatCurrency } from "@/lib/utils";

export type EmployeeRow = {
  employeeCode: string;
  name: string;
  email: string;
  designation: string;
  status: string;
  primaryDivision: string;
  primarySgm: string;
  primarySector: string;
  baseSalary: number;
  bonusEligible: boolean;
};

const columns: ColumnDef<EmployeeRow>[] = [
  { accessorKey: "employeeCode", header: "Employee ID" },
  { accessorKey: "name", header: "Name" },
  { accessorKey: "email", header: "Email" },
  { accessorKey: "designation", header: "Designation" },
  {
    accessorKey: "primarySector",
    header: "Primary Assignment",
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.primarySector}</div>
        <div className="text-xs text-muted-foreground">
          {row.original.primaryDivision} / {row.original.primarySgm}
        </div>
      </div>
    )
  },
  {
    accessorKey: "baseSalary",
    header: "Base Salary",
    cell: ({ row }) => formatCurrency(row.original.baseSalary)
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <Badge variant={row.original.status === "ACTIVE" ? "success" : "outline"}>{row.original.status}</Badge>
  },
  {
    accessorKey: "bonusEligible",
    header: "Bonus",
    cell: ({ row }) => <Badge variant={row.original.bonusEligible ? "secondary" : "outline"}>{row.original.bonusEligible ? "Eligible" : "No"}</Badge>
  }
];

export function EmployeeTable({ data }: { data: EmployeeRow[] }) {
  return <DataTable columns={columns} data={data} searchPlaceholder="Search employees" />;
}
