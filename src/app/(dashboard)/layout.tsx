import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar, MobileNav } from "@/components/layout/app-sidebar";
import { requireSession } from "@/server/auth/permissions";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();

  return (
    <div className="min-h-screen lg:flex">
      <AppSidebar roles={session.user.roles} session={session} />
      <div className="min-w-0 flex-1 pb-16 lg:pb-0">
        <AppHeader session={session} />
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 lg:px-6">{children}</main>
      </div>
      <MobileNav roles={session.user.roles} />
    </div>
  );
}
