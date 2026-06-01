import type { RoleCode } from "@prisma/client";
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      roles: RoleCode[];
      employeeId?: string | null;
    };
  }

  interface User {
    roles?: RoleCode[];
    employeeId?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    roles?: RoleCode[];
    employeeId?: string | null;
  }
}
