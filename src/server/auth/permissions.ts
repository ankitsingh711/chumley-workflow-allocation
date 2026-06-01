import { RoleCode } from "@prisma/client";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { hasRole } from "@/lib/rbac";
export { hasMinimumRole, hasRole, roleLabels } from "@/lib/rbac";

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session;
}

export async function requireRole(roles: RoleCode[]) {
  const session = await requireSession();
  if (!hasRole(session.user.roles, roles)) {
    redirect("/dashboard");
  }
  return session;
}

export async function requireApiRole(roles: RoleCode[]) {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false as const, status: 401, message: "Authentication required." };
  }
  if (!hasRole(session.user.roles, roles)) {
    return { ok: false as const, status: 403, message: "Insufficient permissions." };
  }
  return { ok: true as const, session };
}
