"use client";

import { useActionState, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { createEmployee } from "@/server/actions/employee-actions";
import { ActionMessage } from "@/components/forms/action-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { ActionState, SectorOption } from "@/types/forms";

const initialState: ActionState = { ok: false, message: "" };

export function EmployeeForm({ sectors }: { sectors: SectorOption[] }) {
  const [state, action, pending] = useActionState(createEmployee, initialState);
  const [sectorId, setSectorId] = useState(sectors[0]?.id ?? "");
  const selectedSector = useMemo(() => sectors.find((sector) => sector.id === sectorId) ?? sectors[0], [sectorId, sectors]);

  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <input type="hidden" name="primarySectorId" value={selectedSector?.id ?? ""} />
      <input type="hidden" name="primarySgmId" value={selectedSector?.sgmId ?? ""} />
      <input type="hidden" name="primaryDivisionId" value={selectedSector?.divisionId ?? ""} />
      <div className="space-y-2">
        <Label htmlFor="employeeCode">Employee ID</Label>
        <Input id="employeeCode" name="employeeCode" required placeholder="EMP-1004" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required placeholder="Employee name" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required placeholder="name@company.com" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="mobile">Mobile</Label>
        <Input id="mobile" name="mobile" placeholder="+1 555 0106" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="designation">Designation</Label>
        <Input id="designation" name="designation" required placeholder="Technician" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="joiningDate">Joining Date</Label>
        <Input id="joiningDate" name="joiningDate" type="date" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="baseSalary">Base Salary</Label>
        <Input id="baseSalary" name="baseSalary" type="number" min="0" step="0.01" required placeholder="60000" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <Select id="status" name="status" defaultValue="ACTIVE">
          <option value="ACTIVE">Active</option>
          <option value="ON_LEAVE">On Leave</option>
          <option value="INACTIVE">Inactive</option>
          <option value="TERMINATED">Terminated</option>
        </Select>
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="sector">Primary Assignment</Label>
        <Select id="sector" value={sectorId} onChange={(event) => setSectorId(event.target.value)}>
          {sectors.map((sector) => (
            <option key={sector.id} value={sector.id}>
              {sector.divisionName} / {sector.sgmName} / {sector.name}
            </option>
          ))}
        </Select>
      </div>
      <label className="flex items-center gap-2 text-sm md:col-span-2">
        <input className="size-4 accent-primary" type="checkbox" name="bonusEligible" defaultChecked />
        Bonus eligible
      </label>
      <div className="md:col-span-2">
        <Button disabled={pending} type="submit">
          <Plus />
          {pending ? "Creating" : "Create employee"}
        </Button>
      </div>
      <div className="md:col-span-2">
        <ActionMessage state={state} />
      </div>
    </form>
  );
}
