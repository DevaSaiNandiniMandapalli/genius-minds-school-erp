"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Briefcase, GraduationCap, ClipboardCheck, CalendarClock,
  Award, IndianRupee, Megaphone, Settings, Menu, X, ChevronDown, LogOut, Bell,
} from "lucide-react";
import { cn, initials, avatarColor } from "@/lib/utils";
import { useStore } from "@/lib/store";
export type Role = "admin" | "teacher" | "student" | "parent";
import { Toaster } from "@/components/toast";

interface ShellUser { id: string; name: string; email: string; role: Role; }

const NAV: Array<{ section?: string; href?: string; label?: string; icon?: React.ComponentType<{ className?: string }>; roles?: Role[] }> = [
  { section: "Overview" },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "teacher", "student", "parent"] },
  { section: "People" },
  { href: "/students", label: "Students", icon: Users, roles: ["admin", "teacher"] },
  { href: "/staff", label: "Staff", icon: Briefcase, roles: ["admin"] },
  { section: "Academics" },
  { href: "/academics", label: "Classes & Subjects", icon: GraduationCap, roles: ["admin", "teacher"] },
  { href: "/academics/timetable", label: "Timetable", icon: CalendarClock, roles: ["admin", "teacher"] },
  { href: "/academics/exams", label: "Exams & Results", icon: Award, roles: ["admin", "teacher"] },
  { href: "/attendance", label: "Attendance", icon: ClipboardCheck, roles: ["admin", "teacher"] },
  { href: "/fees", label: "Fees & Finance", icon: IndianRupee, roles: ["admin"] },
  { section: "My Space" },
  { href: "/my/attendance", label: "My Attendance", icon: ClipboardCheck, roles: ["student", "parent"] },
  { href: "/my/timetable", label: "My Timetable", icon: CalendarClock, roles: ["student", "parent"] },
  { href: "/my/results", label: "My Results", icon: Award, roles: ["student", "parent"] },
  { href: "/my/fees", label: "My Fees", icon: IndianRupee, roles: ["student", "parent"] },
  { section: "School" },
  { href: "/announcements", label: "Announcements", icon: Megaphone, roles: ["admin", "teacher", "student", "parent"] },
  { href: "/settings", label: "Settings", icon: Settings, roles: ["admin"] },
];

export function AppShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  const { logout: storeLogout } = useStore();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setDrawer(false); setMenu(false); }, [pathname]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const items = NAV.filter((n) => n.href && n.roles?.includes(user.role)) as Array<{ href: string; label: string; icon: React.ComponentType<{ className?: string }> }>;

  // Group visible items under their section headings
  const grouped: Array<{ title: string; items: typeof items }> = [];
  for (const item of NAV) {
    if (item.section) grouped.push({ title: item.section, items: [] });
    else if (item.href && item.roles?.includes(user.role)) {
      if (grouped.length === 0) grouped.push({ title: "Menu", items: [] });
      grouped[grouped.length - 1].items.push(item as (typeof items)[number]);
    }
  }

  function logout() {
    storeLogout();
    window.location.href = "/login";
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-line px-5">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/genius-minds-mark.png" alt="Genius Minds" className="h-8 w-auto" />
          <span className="font-display text-base font-bold tracking-tight text-foreground">Genius Minds</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Main navigation">
        {grouped.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{group.title}</p>
            <div className="space-y-0.5">
              {group.items.map((n) => (
                <NavItem key={n.href} href={n.href!} label={n.label!} icon={n.icon!} active={pathname === n.href || pathname.startsWith(n.href + "/")} />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-line p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: avatarColor(user.name) }}>
            {initials(user.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
            <p className="truncate text-xs capitalize text-muted">{user.role}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-surface lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-surface shadow-2xl animate-fade-up">{sidebar}</aside>
          <button onClick={() => setDrawer(false)} aria-label="Close menu" className="absolute right-4 top-4 rounded-lg bg-white/90 p-2 text-foreground shadow-md ring-1 ring-line hover:bg-white">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] backdrop-blur lg:px-8">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-foreground lg:hidden">
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/genius-minds-mark.png" alt="Genius Minds" className="h-6 w-auto" />
            <span className="font-display text-sm font-bold tracking-tight text-foreground">Genius Minds</span>
          </div>

          <div className="flex-1" />

          <Link href="/announcements" aria-label="Announcements" className="relative rounded-lg p-2 text-muted transition-colors hover:bg-surface-2 hover:text-foreground">
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gradient-brand animate-pulse-dot" />
          </Link>

          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu}
              className="flex items-center gap-2 rounded-xl border border-line bg-surface py-1.5 pl-1.5 pr-2.5 transition-colors hover:border-brand/40">
              <span className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: avatarColor(user.name) }}>
                {initials(user.name)}
              </span>
              <ChevronDown className="h-4 w-4 text-muted" />
            </button>
            {menu && (
              <div role="menu" className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-line bg-surface p-1.5 shadow-xl animate-fade-up">
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-foreground">{user.name}</p>
                  <p className="text-xs text-muted">{user.email}</p>
                </div>
                <div className="my-1 h-px bg-line" />
                <button onClick={logout} role="menuitem"
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger transition-colors hover:bg-danger/10">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>

      <Toaster />
    </div>
  );
}

function NavItem({ href, label, icon: Icon, active }: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all",
        active ? "bg-brand-soft font-semibold text-brand-strong ring-1 ring-brand/15" : "text-muted hover:bg-surface-2 hover:text-foreground",
      )}
    >
      <Icon className={cn("h-[18px] w-[18px]", active ? "text-brand" : "")} />
      {label}
    </Link>
  );
}