"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Users, Briefcase, GraduationCap, ClipboardCheck, CalendarClock,
  Award, IndianRupee, Megaphone, Settings, Menu, X, ChevronDown, LogOut, Bell, Search, Crown,
} from "lucide-react";
import { cn, initials, avatarColor } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { Toaster, toast } from "@/components/toast";

export type Role = "admin" | "teacher" | "student" | "parent";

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
  const { db, logout: storeLogout, resetDemoData } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setDrawer(false); setMenu(false); setQ(""); }, [pathname]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Ctrl / Cmd + K focuses search
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("global-search")?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const items = NAV.filter((n) => n.href && n.roles?.includes(user.role)) as Array<{ href: string; label: string; icon: React.ComponentType<{ className?: string }> }>;

  const grouped: Array<{ title: string; items: typeof items }> = [];
  for (const item of NAV) {
    if (item.section) grouped.push({ title: item.section, items: [] });
    else if (item.href && item.roles?.includes(user.role)) {
      if (grouped.length === 0) grouped.push({ title: "Menu", items: [] });
      grouped[grouped.length - 1].items.push(item as (typeof items)[number]);
    }
  }

  const audiences = user.role === "parent" ? ["all", "parents"] : user.role === "student" ? ["all", "students"] : user.role === "teacher" ? ["all", "teachers"] : ["all", "teachers", "students", "parents"];
  const notifCount = db ? db.announcements.filter((a) => audiences.includes(a.audience)).length : 0;

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    return items.filter((i) => i.label.toLowerCase().includes(query)).slice(0, 6);
  }, [q, items]);

  function logout() {
    storeLogout();
    window.location.href = "/login";
  }

  function resetData() {
    if (window.confirm("Reset all data back to the original demo dataset?")) {
      resetDemoData();
      toast("success", "Demo data restored");
    }
  }

  function go(href: string) {
    router.push(href);
    setQ("");
  }

  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/announcements", label: "Announcements", icon: Megaphone },
    ...(user.role === "admin" ? [{ href: "/settings", label: "Settings", icon: Settings }] : []),
    ...(user.role === "student" || user.role === "parent"
      ? [{ href: "/my/attendance", label: "My Attendance", icon: ClipboardCheck }, { href: "/my/fees", label: "My Fees", icon: IndianRupee }]
      : []),
  ];

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-line px-5">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/genius-minds-mark.png" alt="Genius Minds" className="h-8 w-auto" />
          <span>
            <span className="block font-display text-[15px] font-bold leading-none tracking-tight text-foreground">Genius Minds</span>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.18em] text-muted">School ERP</span>
          </span>
        </Link>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {grouped.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">{group.title}</p>
            <div className="space-y-0.5">
              {group.items.map((n) => (
                <NavItem key={n.href} href={n.href!} label={n.label!} icon={n.icon!} active={pathname === n.href || pathname.startsWith(n.href + "/")} />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="p-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand to-accent p-4 text-white">
          <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/15 blur-xl" />
          <Crown className="h-6 w-6 text-yellow-200" />
          <p className="mt-2 text-sm font-bold">Genius Minds ERP</p>
          <p className="mt-0.5 text-[11px] leading-snug text-white/75">Your whole school in one place</p>
          {user.role === "admin" && (
            <button onClick={resetData} className="mt-3 w-full rounded-lg bg-white/20 py-1.5 text-xs font-semibold backdrop-blur transition-colors hover:bg-white/30">
              Reset Demo Data
            </button>
          )}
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
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur lg:px-6">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-foreground lg:hidden">
            <Menu className="h-5 w-5" />
          </button>

          {/* Global search */}
          <div className="relative hidden w-full max-w-sm md:block">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <form onSubmit={(e) => { e.preventDefault(); if (results[0]) go(results[0].href); }}>
              <input
                id="global-search" value={q} onChange={(e) => setQ(e.target.value)}
                placeholder="Search anything…  (Ctrl + K)" aria-label="Search pages"
                className="w-full rounded-xl border border-line bg-surface-2/70 py-2 pl-10 pr-3 text-sm text-foreground placeholder:text-muted/70 focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </form>
            {q.trim() && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-line bg-surface shadow-xl animate-fade-up">
                {results.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-muted">No matches for “{q}”</p>
                ) : (
                  results.map((r) => (
                    <button key={r.href} onClick={() => go(r.href)} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-2">
                      <r.icon className="h-4 w-4 text-muted" /> {r.label}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="flex-1" />

          <Link href="/announcements" aria-label="Announcements" className="relative rounded-lg p-2 text-muted transition-colors hover:bg-surface-2 hover:text-foreground">
            <Bell className="h-5 w-5" />
            {notifCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger px-1 text-[9px] font-bold text-white">{notifCount}</span>
            )}
          </Link>

          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu}
              className="flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2 transition-colors hover:bg-surface-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-white" style={{ background: avatarColor(user.name) }}>
                {initials(user.name)}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-bold leading-tight text-foreground">{user.name}</span>
                <span className="block text-[10px] capitalize leading-tight text-muted">{user.role}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-muted" />
            </button>
            {menu && (
              <div role="menu" className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-2xl animate-fade-up">
                <div className="flex items-center gap-3 px-3 py-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: avatarColor(user.name) }}>
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                </div>
                <div className="my-1 h-px bg-line" />
                {menuItems.map((m) => (
                  <button key={m.href} onClick={() => { setMenu(false); router.push(m.href); }} role="menuitem"
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-2">
                    <m.icon className="h-4 w-4 text-muted" /> {m.label}
                  </button>
                ))}
                <div className="my-1 h-px bg-line" />
                <button onClick={logout} role="menuitem"
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/10">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-6 lg:py-7">{children}</main>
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
        active ? "bg-brand font-semibold text-white shadow-md shadow-brand/25" : "text-muted hover:bg-surface-2 hover:text-foreground",
      )}
    >
      <Icon className="h-[18px] w-[18px]" />
      {label}
    </Link>
  );
}