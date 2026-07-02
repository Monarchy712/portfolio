"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/config/constants";
import { adminNavItems } from "@/features/admin/config/navigation";

export function AdminSidebar() {
  const pathname = usePathname();
  let lastGroup: string | undefined;

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r bg-card">
      <div className="border-b px-5 py-4">
        <Link href="/admin" className="font-semibold tracking-tight">
          {APP_NAME}
        </Link>
        <p className="text-xs text-muted-foreground">Admin OS</p>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-2">
        {adminNavItems.map(({ href, label, icon: Icon, group }) => {
          const showGroup = group && group !== lastGroup;
          if (group) lastGroup = group;

          const active =
            href === "/admin"
              ? pathname === "/admin"
              : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <div key={href}>
              {showGroup ? (
                <p className="mb-1 mt-3 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground first:mt-1">
                  {group}
                </p>
              ) : null}
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
