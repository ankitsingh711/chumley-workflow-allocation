"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { createAssignment } from "@/server/actions/assignment-actions";
import { ActionMessage } from "@/components/forms/action-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ActionState, EmployeeOption, SectorOption } from "@/types/forms";

const initialState: ActionState = { ok: false, message: "" };

export function AssignmentForm({ employees, sectors }: { employees: EmployeeOption[]; sectors: SectorOption[] }) {
  const [state, action, pending] = useActionState(createAssignment, initialState);

  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="employeeId">Employee</Label>
        <Select id="employeeId" name="employeeId" required>
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.employeeCode} - {employee.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="targetSectorId">Temporary Sector</Label>
        <Select id="targetSectorId" name="targetSectorId" required>
          {sectors.map((sector) => (
            <option key={sector.id} value={sector.id}>
              {sector.divisionName} / {sector.sgmName} / {sector.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="startDate">Start Date</Label>
        <Input id="startDate" name="startDate" type="date" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="endDate">End Date</Label>
        <Input id="endDate" name="endDate" type="date" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <Select id="status" name="status" defaultValue="PLANNED">
          <option value="PLANNED">Planned</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="reason">Assignment Reason</Label>
        <Input id="reason" name="reason" required placeholder="Capacity support" />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" placeholder="Optional context for managers and HR" />
      </div>
      <div className="md:col-span-2">
        <Button disabled={pending} type="submit">
          <Plus />
          {pending ? "Creating" : "Create assignment"}
        </Button>
      </div>
      <div className="md:col-span-2">
        <ActionMessage state={state} />
      </div>
    </form>
  );
}
