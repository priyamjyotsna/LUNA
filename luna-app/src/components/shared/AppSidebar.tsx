"use client";

import Link from "next/link";
import { CalendarDays, LayoutDashboard, LineChart, LogOut, Settings, SmilePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarLogPeriodButton } from "@/components/dashboard/SidebarLogPeriodButton";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Today", icon: LayoutDashboard },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/insights", label: "Insights", icon: LineChart },
  { href: "/symptoms", label: "Symptoms", icon: SmilePlus },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppSidebar({ className }: { className?: string }) {
  return (
    <aside
      className={cn(
        "sticky top-0 flex h-dvh w-56 shrink-0 flex-col border-r border-border bg-sidebar py-6",
        className,
      )}
      aria-label="Main navigation"
    >
      <div className="shrink-0 px-4 pb-6">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-primary">
          Luna
        </Link>
        <p className="mt-1 text-xs text-muted-foreground">Your body&apos;s rhythm, understood.</p>
      </div>
      <div className="shrink-0">
        <SidebarLogPeriodButton />
      </div>
      <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent"
          >
            <Icon className="size-4 opacity-80" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto shrink-0 border-t border-sidebar-border px-2 pt-4 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))]">
        <Button
          asChild
          variant="ghost"
          className="w-full justify-start gap-2 text-muted-foreground"
        >
          <Link href="/logout">
            <LogOut className="size-4" aria-hidden />
            Sign out
          </Link>
        </Button>
      </div>
    </aside>
  );
}
