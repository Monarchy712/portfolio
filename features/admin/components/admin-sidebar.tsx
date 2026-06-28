"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  FolderKanban,
  ImageIcon,
  LayoutDashboard,
  Settings,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME, ADMIN_PREFIX } from "@/config/constants";

const navItems = [
  { href: ADMIN_PREFIX, label: "Dashboard", icon: LayoutDashboard },
  { href: `${ADMIN_PREFIX}/projects`, label: "Projects", icon: FolderKanban },
  { href: `${ADMIN_PREFIX}/activities`, label: "Activities", icon: Activity },
  { href: `${ADMIN_PREFIX}/media`, label: "Media", icon: ImageIcon },
  { href: `${ADMIN_PREFIX}/resume`, label: "Resume", icon: FileText },
  { href: `${ADMIN_PREFIX}/settings`, label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-card">
      <div className="border-b px-6 py-5">
        <Link href={ADMIN_PREFIX} className="font-semibold tracking-tight">
          {APP_NAME}
        </Link>
        <p className="text-xs text-muted-foreground">Admin</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active =
            href === ADMIN_PREFIX
              ? pathname === ADMIN_PREFIX
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
