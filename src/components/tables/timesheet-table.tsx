"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/tables/data-table";
import { formatHours } from "@/lib/utils";

export type TimesheetRow = {
  id: string;
  workDate: string;
  employee: string;
  employeeCode: string;
  division: string;
  sgm: string;
  sector: string;
  hours: number;
  status: string;
  isCrossSector: boolean;
};

const columns: ColumnDef<TimesheetRow>[] = [
  { accessorKey: "workDate", header: "Date" },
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
  {
    accessorKey: "sector",
    header: "Worked In",
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.sector}</div>
        <div className="text-xs text-muted-foreground">
          {row.original.division} / {row.original.sgm}
        </div>
      </div>
    )
  },
  { accessorKey: "hours", header: "Hours", cell: ({ row }) => formatHours(row.original.hours) },
  {
    accessorKey: "isCrossSector",
    header: "Type",
    cell: ({ row }) => <Badge variant={row.original.isCrossSector ? "warning" : "secondary"}>{row.original.isCrossSector ? "Cross-sector" : "Primary"}</Badge>
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <Badge variant={row.original.status === "APPROVED" ? "success" : "outline"}>{row.original.status}</Badge>
  }
];

export function TimesheetTable({ data }: { data: TimesheetRow[] }) {
  return <DataTable columns={columns} data={data} searchPlaceholder="Search timesheets" />;
}
