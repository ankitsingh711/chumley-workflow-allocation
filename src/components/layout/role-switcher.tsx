"use client";

import * as React from "react";
import { RoleCode } from "@prisma/client";
import { roleLabels } from "@/lib/rbac";
import { Select } from "@/components/ui/select";

export function RoleSwitcher() {
  const [currentRole, setCurrentRole] = React.useState<RoleCode>("SUPER_ADMIN");

  React.useEffect(() => {
    const cookies = document.cookie.split("; ");
    const mockRoleCookie = cookies.find((row) => row.startsWith("mock-role="));
    if (mockRoleCookie) {
      const val = mockRoleCookie.split("=")[1] as RoleCode;
      if (val in roleLabels) {
        setCurrentRole(val);
      }
    }
  }, []);

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextRole = e.target.value as RoleCode;
    setCurrentRole(nextRole);
    // Set the cookie (valid for 1 year)
    document.cookie = `mock-role=${nextRole}; path=/; max-age=31536000`;
    // Refresh the page to reload mock session
    window.location.reload();
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">Role Switcher:</span>
      <Select
        value={currentRole}
        onChange={handleRoleChange}
        className="h-8 w-[150px] py-0 bg-card text-xs font-semibold"
      >
        <option value="SUPER_ADMIN">{roleLabels.SUPER_ADMIN}</option>
        <option value="HR_ADMIN">{roleLabels.HR_ADMIN}</option>
        <option value="SECTOR_MANAGER">{roleLabels.SECTOR_MANAGER}</option>
        <option value="EMPLOYEE">{roleLabels.EMPLOYEE}</option>
      </Select>
    </div>
  );
}
