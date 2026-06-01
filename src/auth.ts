import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { RoleCode } from "@prisma/client";
import { NextResponse } from "next/server";

export async function auth() {
  let mockRole: RoleCode | undefined;
  
  try {
    const cookieStore = await cookies();
    mockRole = cookieStore.get("mock-role")?.value as RoleCode | undefined;
  } catch {
    // cookies() might fail in some contexts like static generation or build time, default to SUPER_ADMIN
  }

  let targetEmail = "admin@workforce.local";
  if (mockRole === RoleCode.HR_ADMIN) {
    targetEmail = "hr@workforce.local";
  } else if (mockRole === RoleCode.SECTOR_MANAGER) {
    targetEmail = "manager@workforce.local";
  } else if (mockRole === RoleCode.EMPLOYEE) {
    targetEmail = "john@workforce.local";
  }

  // Find user in DB
  const user = await prisma.user.findUnique({
    where: { email: targetEmail },
    include: {
      roles: { include: { role: true } },
      employee: true
    }
  });

  if (!user) {
    // Fallback if DB is not seeded or during build-time
    return {
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
      user: {
        id: "mock-admin-id",
        name: "Avery Stone",
        email: targetEmail,
        roles: [RoleCode.SUPER_ADMIN],
        employeeId: null
      }
    };
  }

  return {
    expires: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      roles: user.roles.map((item) => item.role.code),
      employeeId: user.employee?.id ?? null
    }
  };
}

const dummyHandler = () => NextResponse.json({ message: "Auth endpoints are disabled." });
export const handlers = {
  GET: dummyHandler,
  POST: dummyHandler
};

export async function signIn() {}
export async function signOut() {}
