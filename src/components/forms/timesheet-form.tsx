"use client";

import { useActionState, useMemo, useState } from "react";
import { Send } from "lucide-react";
import { submitTimesheet } from "@/server/actions/timesheet-actions";
import { ActionMessage } from "@/components/forms/action-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ActionState, EmployeeOption, SectorOption } from "@/types/forms";

const initialState: ActionState = { ok: false, message: "" };

export function TimesheetForm({
  employees,
  sectors,
  currentEmployeeId,
  canSelectEmployee
}: {
  employees: EmployeeOption[];
  sectors: SectorOption[];
  currentEmployeeId?: string | null;
  canSelectEmployee: boolean;
}) {
  const [state, action, pending] = useActionState(submitTimesheet, initialState);
  const [sectorId, setSectorId] = useState(sectors[0]?.id ?? "");
  const selectedSector = useMemo(() => sectors.find((sector) => sector.id === sectorId) ?? sectors[0], [sectorId, sectors]);
  const defaultEmployeeId = canSelectEmployee ? employees[0]?.id : currentEmployeeId;

  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <input type="hidden" name="divisionWorkedId" value={selectedSector?.divisionId ?? ""} />
      <input type="hidden" name="sgmWorkedId" value={selectedSector?.sgmId ?? ""} />
      <input type="hidden" name="sectorWorkedId" value={selectedSector?.id ?? ""} />
      {canSelectEmployee ? (
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="employeeId">Employee</Label>
          <Select id="employeeId" name="employeeId" required defaultValue={defaultEmployeeId ?? ""}>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.employeeCode} - {employee.name}
              </option>
            ))}
          </Select>
        </div>
      ) : (
        <input type="hidden" name="employeeId" value={defaultEmployeeId ?? ""} />
      )}
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="sector">Sector Worked</Label>
        <Select id="sector" value={sectorId} onChange={(event) => setSectorId(event.target.value)}>
          {sectors.map((sector) => (
            <option key={sector.id} value={sector.id}>
              {sector.divisionName} / {sector.sgmName} / {sector.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="workDate">Date</Label>
        <Input id="workDate" name="workDate" type="date" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="checkIn">Check-In</Label>
        <Input id="checkIn" name="checkIn" type="datetime-local" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="checkOut">Check-Out</Label>
        <Input id="checkOut" name="checkOut" type="datetime-local" required />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" placeholder="Work completed, exceptions, or context" />
      </div>
      <div className="md:col-span-2">
        <Button disabled={pending} type="submit">
          <Send />
          {pending ? "Submitting" : "Submit timesheet"}
        </Button>
      </div>
      <div className="md:col-span-2">
        <ActionMessage state={state} />
      </div>
    </form>
  );
}
