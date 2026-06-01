"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { RoleCode } from "@prisma/client";
import type { Session } from "next-auth";
import {
  BarChart3,
  Building2,
  CalendarClock,
  ClipboardCheck,
  FileSpreadsheet,
  Gauge,
  Gift,
  Network,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { hasRole, roleLabels } from "@/lib/rbac";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Gauge, roles: ["SUPER_ADMIN", "HR_ADMIN", "SECTOR_MANAGER", "EMPLOYEE"] },
  { href: "/employees", label: "Employees", icon: Users, roles: ["SUPER_ADMIN", "HR_ADMIN", "SECTOR_MANAGER"] },
  { href: "/assignments", label: "Assignments", icon: Network, roles: ["SUPER_ADMIN", "HR_ADMIN", "SECTOR_MANAGER", "EMPLOYEE"] },
  { href: "/timesheets", label: "Timesheets", icon: CalendarClock, roles: ["SUPER_ADMIN", "HR_ADMIN", "SECTOR_MANAGER", "EMPLOYEE"] },
  { href: "/approvals", label: "Approvals", icon: ClipboardCheck, roles: ["SUPER_ADMIN", "HR_ADMIN", "SECTOR_MANAGER"] },
  { href: "/bonus/rules", label: "Bonus Rules", icon: Gift, roles: ["SUPER_ADMIN", "HR_ADMIN"] },
  { href: "/bonus/calculations", label: "Bonus Runs", icon: BarChart3, roles: ["SUPER_ADMIN", "HR_ADMIN", "EMPLOYEE"] },
  { href: "/organization", label: "Organization", icon: Building2, roles: ["SUPER_ADMIN", "HR_ADMIN", "SECTOR_MANAGER"] },
  { href: "/reports", label: "Reports", icon: FileSpreadsheet, roles: ["SUPER_ADMIN", "HR_ADMIN", "SECTOR_MANAGER"] }
] as const;

function getInitials(name?: string | null) {
  if (!name) return "US";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function AppSidebar({ roles, session }: { roles: RoleCode[]; session?: Session }) {
  const pathname = usePathname();
  const visibleItems = navItems.filter((item) => hasRole(roles, item.roles as readonly RoleCode[]));

  return (
    <aside className="hidden h-screen w-72 shrink-0 border-r bg-card lg:sticky lg:top-0 lg:flex lg:flex-col lg:justify-between">
      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex h-16 items-center border-b px-5">
          <Link href="/dashboard" className="flex items-center gap-2">
            <svg width="30" height="30" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-[30px] shrink-0">
              <path d="M5 8C5 6.34315 6.34315 5 8 5H21C22.2152 5 23.3361 5.67919 23.9056 6.75518L30.1278 18.5085C30.7716 19.7246 30.6559 21.1963 29.832 22.302L23.61 30.6552C23.0722 31.3773 22.2117 31.8 21.2995 31.8H8C6.34315 31.8 5 30.4569 5 28.8V8Z" fill="#E6FF00" stroke="#1B54B2" strokeWidth="3.5" strokeLinejoin="round"/>
              <path d="M15 10V22" stroke="#1B54B2" strokeWidth="3" strokeLinecap="round"/>
              <path d="M10 10H15" stroke="#1B54B2" strokeWidth="3" strokeLinecap="round"/>
              <path d="M10 14H15" stroke="#1B54B2" strokeWidth="3" strokeLinecap="round"/>
              <path d="M10 18H15" stroke="#1B54B2" strokeWidth="3" strokeLinecap="round"/>
              <path d="M10 22H15" stroke="#1B54B2" strokeWidth="3" strokeLinecap="round"/>
            </svg>
            <span className="text-2.5xl font-extrabold text-[#1B54B2] tracking-tight font-sans">aspect</span>
          </Link>
        </div>
        <nav className="space-y-1 py-4 flex-1 overflow-y-auto pl-0">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex h-11 items-center gap-3 pl-6 pr-4 mr-4 rounded-r-full text-sm font-semibold transition-colors duration-150",
                  active
                    ? "bg-[#E6FF00] text-[#0F172A]"
                    : "text-[#1E3A8A] hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {session?.user && (
        <div className="p-4 border-t bg-slate-50/50">
          <div className="flex items-center gap-3 rounded-xl bg-[#EAF2FD] p-3 text-slate-800">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E6FF00] font-bold text-slate-900 border border-slate-200">
              {getInitials(session.user.name)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">Signed in as</div>
              <div className="truncate text-sm font-bold text-slate-900">{session.user.name}</div>
              <div className="truncate text-xs text-slate-600 font-semibold">
                {session.user.roles && session.user.roles[0] ? roleLabels[session.user.roles[0]] : "User"}
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

export function MobileNav({ roles }: { roles: RoleCode[] }) {
  const pathname = usePathname();
  const visibleItems = navItems.filter((item) => hasRole(roles, item.roles as readonly RoleCode[]));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card lg:hidden h-16 shadow-lg">
      {visibleItems.slice(0, 5).map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex h-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
              active ? "text-[#0F172A] bg-[#E6FF00]/10 border-t-2 border-[#0F172A]" : "text-slate-600 hover:text-[#0F172A]"
            )}
          >
            <Icon className="size-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
