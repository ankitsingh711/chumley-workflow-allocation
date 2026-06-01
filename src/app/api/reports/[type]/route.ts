import { NextResponse } from "next/server";
import { RoleCode } from "@prisma/client";
import { ReportService, type ReportType } from "@/server/services/report.service";
import { requireApiRole } from "@/server/auth/permissions";
import { rowsToXlsx } from "@/server/services/xlsx-export.service";

const reportService = new ReportService();
const reportTypes: ReportType[] = [
  "employee-bonus",
  "sector-utilization",
  "sgm-utilization",
  "division-utilization",
  "cross-sector",
  "monthly-hours"
];

function fileName(type: string, extension: string) {
  return `${type}-${new Date().toISOString().slice(0, 10)}.${extension}`;
}

export async function GET(request: Request, { params }: { params: Promise<{ type: string }> }) {
  const guard = await requireApiRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  if (!guard.ok) return NextResponse.json({ message: guard.message }, { status: guard.status });

  const { type } = await params;
  if (!reportTypes.includes(type as ReportType)) {
    return NextResponse.json({ message: "Unknown report type." }, { status: 404 });
  }

  const url = new URL(request.url);
  const format = url.searchParams.get("format") ?? "json";
  const rows = (await reportService.rows(type as ReportType)) as Record<string, unknown>[];

  if (format === "csv") {
    return new NextResponse(reportService.toCsv(rows), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="${fileName(type, "csv")}"`
      }
    });
  }

  if (format === "xlsx") {
    const workbook = rowsToXlsx(rows);
    return new NextResponse(workbook, {
      headers: {
        "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "content-disposition": `attachment; filename="${fileName(type, "xlsx")}"`
      }
    });
  }

  if (format === "pdf") {
    const { jsPDF } = await import("jspdf");
    await import("jspdf-autotable");
    const doc = new jsPDF({ orientation: "landscape" });
    const headers = rows[0] ? Object.keys(rows[0]) : ["Report"];
    doc.text(type.replaceAll("-", " "), 14, 14);
    (doc as unknown as { autoTable: (options: unknown) => void }).autoTable({
      head: [headers],
      body: rows.map((row) => headers.map((header) => String(row[header] ?? ""))),
      startY: 20,
      styles: { fontSize: 8 }
    });
    const pdf = Buffer.from(doc.output("arraybuffer"));
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${fileName(type, "pdf")}"`
      }
    });
  }

  return NextResponse.json({ rows });
}
