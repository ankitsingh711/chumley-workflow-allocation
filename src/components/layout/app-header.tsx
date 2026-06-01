import type { Session } from "next-auth";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { RoleSwitcher } from "@/components/layout/role-switcher";
import { roleLabels } from "@/lib/rbac";

export function AppHeader({ session }: { session: Session }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur lg:px-6">
      <div className="hidden max-w-md flex-1 items-center gap-2 lg:flex">
        <Search className="size-4 text-muted-foreground" />
        <Input aria-label="Search" placeholder="Search employees, sectors, reports" className="h-9 bg-card" />
      </div>
      <div className="min-w-0 lg:hidden">
        <div className="truncate text-sm font-semibold">Workforce Allocation</div>
        <div className="truncate text-xs text-muted-foreground">{session?.user?.email}</div>
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-1 md:flex">
          {session?.user?.roles?.map((role) => (
            <Badge key={role} variant="secondary">
              {roleLabels[role]}
            </Badge>
          ))}
        </div>
        <RoleSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}
