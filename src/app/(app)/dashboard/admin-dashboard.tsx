"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  Users, Briefcase, ClipboardCheck, IndianRupee, ShieldCheck, ArrowRight, TrendingUp,
  UserPlus, CalendarClock, Megaphone, Award, Activity, Wallet, BarChart3, Zap, Star, Route,
} from "lucide-react";
import type { SessionUser } from "@/lib/store";
import { useStore, todayISO } from "@/lib/store";
import { WelcomeBanner } from "@/components/welcome-banner";
import { AttendanceTrendChart } from "@/components/charts";
import { cn, formatMoney } from "@/lib/utils";

/* ---------------- small pieces ---------------- */

function Sparkline({ points, className }: { points: number[]; className?: string }) {
  const pts = points.length >= 2 ? points : [0, ...points];
  const W = 120, H = 32;
  const min = Math.min(...pts), max = Math.max(...pts);
  const span = max - min || 1;
  const coords = pts.map((p, i) => [(i / (pts.length - 1)) * W, H - 4 - ((p - min) / span) * (H - 8)] as [number, number]);
  const line = coords.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const id = useMemo(() => "sp" + Math.random().toString(36).slice(2, 8), []);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const toneMap: Record<string, string> = {
  brand: "bg-brand-soft text-brand ring-1 ring-brand/15",
  info: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-500/15",
  success: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/15",
  purple: "bg-purple-50 text-purple-600 ring-1 ring-purple-500/15",
};

function DashStat({ label, value, delta, icon: Icon, tone, spark, sparkCls }: {
  label: string; value: string; delta?: string; icon: React.ComponentType<{ className?: string }>;
  tone: keyof typeof toneMap; spark: number[]; sparkCls: string;
}) {
  const up = !delta || !delta.startsWith("-");
  return (
    <div className="card relative overflow-hidden p-5">
      <div className="flex items-start justify-between">
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", toneMap[tone])}>
          <Icon className="h-5 w-5" />
        </span>
        {delta && (
          <span className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1",
            up ? "bg-emerald-50 text-emerald-600 ring-emerald-500/15" : "bg-amber-50 text-amber-700 ring-amber-500/15",
          )}>
            <TrendingUp className={cn("h-3 w-3", !up && "rotate-180")} /> {delta.replace("-", "")}
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground">{value}</p>
      <p className="text-xs text-muted">{label}</p>
      <Sparkline points={spark} className={cn("mt-3 h-8 w-full", sparkCls)} />
    </div>
  );
}

function CardHeader({ icon: Icon, title, viewAllHref }: { icon: React.ComponentType<{ className?: string }>; title: string; viewAllHref?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2.5 font-display text-sm font-bold text-foreground">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white">
          <Icon className="h-3.5 w-3.5" />
        </span>
        {title}
      </h2>
      {viewAllHref && (
        <Link href={viewAllHref} className="flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
          View All <ArrowRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

function ActionTile({ href, label, icon: Icon }: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Link href={href} className="flex flex-col items-center justify-center gap-2 rounded-xl border border-line bg-surface p-4 text-center transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/15">
        <Icon className="h-5 w-5" />
      </span>
      <span className="text-xs font-semibold text-foreground">{label}</span>
    </Link>
  );
}

function activityIcon(action: string): { icon: React.ComponentType<{ className?: string }>; cls: string } {
  const a = action.toLowerCase();
  if (a.includes("attend")) return { icon: ClipboardCheck, cls: "bg-emerald-50 text-emerald-600 ring-emerald-500/15" };
  if (a.includes("payment") || a.includes("fee") || a.includes("invoice")) return { icon: Wallet, cls: "bg-amber-50 text-amber-600 ring-amber-500/15" };
  if (a.includes("student") || a.includes("admis")) return { icon: Users, cls: "bg-indigo-50 text-indigo-600 ring-indigo-500/15" };
  if (a.includes("announce")) return { icon: Megaphone, cls: "bg-pink-50 text-pink-600 ring-pink-500/15" };
  if (a.includes("exam") || a.includes("mark")) return { icon: Award, cls: "bg-purple-50 text-purple-600 ring-purple-500/15" };
  return { icon: Activity, cls: "bg-surface-2 text-muted ring-line" };
}

/* ---------------- dashboard ---------------- */

export function AdminDashboard({ user }: { user: SessionUser }) {
  const { db } = useStore();
  const isAdmin = user.role === "admin";
  const today = todayISO();

  const data = useMemo(() => {
    if (!db) return null;
    const active = db.students.filter((s) => s.status === "active");
    const staffActive = db.staff.filter((s) => s.status === "active");
    const todayAtt = db.student_attendance.filter((a) => a.date === today);
    const presentToday = todayAtt.filter((a) => a.status !== "absent").length;
    const todayPct = todayAtt.length ? Math.round((presentToday / todayAtt.length) * 100) : 0;

    // daily trend
    const trendMap = new Map<string, { total: number; present: number }>();
    for (const a of db.student_attendance) {
      const t = trendMap.get(a.date) ?? { total: 0, present: 0 };
      t.total++;
      if (a.status !== "absent") t.present++;
      trendMap.set(a.date, t);
    }
    const trend = [...trendMap.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-14)
      .map(([date, t]) => ({ date, pct: Math.round((t.present / t.total) * 100) }));
    const prev7 = trend.slice(-8, -1).map((t) => t.pct);
    const prevAvg = prev7.length ? Math.round(prev7.reduce((a, b) => a + b, 0) / prev7.length) : todayPct;
    const attDelta = todayPct - prevAvg;

    // monthly admissions (cumulative, last 8 months)
    const monthKey = (d: string) => d.slice(0, 7);
    const now = new Date();
    const months: string[] = [];
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(d.toISOString().slice(0, 7));
    }
    const admitByMonth = new Map<string, number>();
    for (const s of db.students) {
      const k = monthKey(s.joined_on ?? "");
      admitByMonth.set(k, (admitByMonth.get(k) ?? 0) + 1);
    }
    let cum = 0;
    const enrollSpark: number[] = [];
    const monthCounts: number[] = [];
    for (const m of months) {
      cum += admitByMonth.get(m) ?? 0;
      enrollSpark.push(cum);
      monthCounts.push(admitByMonth.get(m) ?? 0);
    }
    const newThisMonth = monthCounts[monthCounts.length - 1] ?? 0;

    // staff cumulative
    const staffByMonth = new Map<string, number>();
    for (const s of db.staff) {
      const k = monthKey(s.joined_on ?? "");
      staffByMonth.set(k, (staffByMonth.get(k) ?? 0) + 1);
    }
    let scum = 0;
    const staffSpark: number[] = [];
    for (const m of months) {
      scum += staffByMonth.get(m) ?? 0;
      staffSpark.push(scum);
    }
    const newStaff = staffByMonth.get(months[months.length - 1]) ?? 0;

    // fees
    const monthPay = new Map<string, number>();
    for (const p of db.payments) {
      const m = monthKey(p.paid_on);
      monthPay.set(m, (monthPay.get(m) ?? 0) + p.amount);
    }
    const collections = months.slice(-6).map((m) => ({ month: m, amount: Math.round(monthPay.get(m) ?? 0) }));
    const collected = db.payments.reduce((a, p) => a + p.amount, 0);
    const due = db.fee_invoices
      .filter((i) => i.status !== "paid")
      .reduce((a, i) => a + (i.amount - db.payments.filter((p) => p.invoice_id === i.id).reduce((x, p) => x + p.amount, 0)), 0);
    const thisMonth = collections[collections.length - 1]?.amount ?? 0;
    const lastMonth = collections[collections.length - 2]?.amount ?? 0;
    const feeDelta = lastMonth > 0 ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : null;

    // top classes by attendance
    const classStats = db.sections
      .map((sec) => {
        const ids = new Set(db.students.filter((s) => s.section_id === sec.id).map((s) => s.id));
        const rows = db.student_attendance.filter((a) => ids.has(a.student_id));
        const present = rows.filter((a) => a.status !== "absent").length;
        return {
          id: sec.id,
          name: (db.classes.find((c) => c.id === sec.class_id)?.name ?? "") + " - " + sec.name,
          pct: rows.length ? Math.round((present / rows.length) * 100) : null,
          students: ids.size,
        };
      })
      .filter((c) => c.pct !== null)
      .sort((a, b) => (b.pct ?? 0) - (a.pct ?? 0))
      .slice(0, 4);

    const activities = db.activities.slice(0, 5).map((a) => ({
      action: a.action,
      name: db.users.find((u) => u.id === a.user_id)?.name ?? null,
      created_at: a.created_at,
    }));

    const announcements = db.announcements
      .filter((a) => ["all", "teachers"].includes(a.audience))
      .sort((a, b) => b.pinned - a.pinned || (a.created_at < b.created_at ? 1 : -1))
      .length;

    return {
      active, staffActive, todayAtt, todayPct, attDelta, trend, enrollSpark, staffSpark,
      newThisMonth, newStaff, collections, collected, due, feeDelta, classStats, activities, announcements,
    };
  }, [db, today]);

  if (!data) return null;

  const attDeltaText = data.todayAtt.length
    ? `${data.attDelta >= 0 ? "+" : "-"}${Math.abs(data.attDelta)}% vs last week`
    : undefined;
  const feeDeltaText = data.feeDelta !== null ? `${data.feeDelta >= 0 ? "+" : "-"}${Math.abs(data.feeDelta)}% vs last month` : undefined;
  const examCount = db?.exams.length ?? 0;
  const subjectCount = db?.subjects.length ?? 0;

  return (
    <div className="space-y-5">
      {/* Welcome banner */}
      <WelcomeBanner
        title={`Welcome Back, ${user.name.split(" ")[0]}! 👋`}
        subtitle="Here's what's happening with your school today."
      />

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashStat label="Total Students" value={String(data.active.length)} delta={data.newThisMonth > 0 ? `+${data.newThisMonth} this month` : undefined}
          icon={Users} tone="brand" spark={data.enrollSpark} sparkCls="text-brand" />
        <DashStat label="Attendance Today" value={`${data.todayPct}%`} delta={attDeltaText}
          icon={ShieldCheck} tone="info" spark={data.trend.slice(-8).map((t) => t.pct)} sparkCls="text-indigo-500" />
        {isAdmin ? (
          <DashStat label="Fees Collected" value={formatMoney(data.collected)} delta={feeDeltaText ?? undefined}
            icon={IndianRupee} tone="success" spark={data.collections.map((c) => c.amount)} sparkCls="text-emerald-500" />
        ) : (
          <DashStat label="Exams Scheduled" value={String(examCount)} icon={Award} tone="success" spark={[1, 2, 2, 3]} sparkCls="text-emerald-500" />
        )}
        {isAdmin ? (
          <DashStat label="Teaching & Staff" value={String(data.staffActive.length)} delta={data.newStaff > 0 ? `+${data.newStaff} this month` : undefined}
            icon={Briefcase} tone="purple" spark={data.staffSpark} sparkCls="text-purple-500" />
        ) : (
          <DashStat label="Subjects" value={String(subjectCount)} icon={Briefcase} tone="purple" spark={[1, 2, 3, 4]} sparkCls="text-purple-500" />
        )}
      </div>

      {/* Analytics + Quick Actions */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2.5 font-display text-sm font-bold text-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white">
                <BarChart3 className="h-3.5 w-3.5" />
              </span>
              Analytics Overview
            </h2>
            <span className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-muted">Last 14 Days</span>
          </div>
          {data.trend.length ? (
            <AttendanceTrendChart data={data.trend} />
          ) : (
            <p className="py-16 text-center text-sm text-muted">No attendance recorded yet.</p>
          )}
        </div>

        <div className="card p-5">
          <CardHeader icon={Zap} title="Quick Actions" />
          <div className="grid grid-cols-2 gap-3">
            {isAdmin ? (
              <>
                <ActionTile href="/students" label="Admit Student" icon={UserPlus} />
                <ActionTile href="/attendance" label="Mark Attendance" icon={CalendarClock} />
                <ActionTile href="/fees" label="Record Payment" icon={IndianRupee} />
                <ActionTile href="/announcements" label="New Announcement" icon={Megaphone} />
              </>
            ) : (
              <>
                <ActionTile href="/attendance" label="Mark Attendance" icon={CalendarClock} />
                <ActionTile href="/academics/exams" label="Enter Marks" icon={Award} />
                <ActionTile href="/academics/timetable" label="Timetable" icon={Route} />
                <ActionTile href="/announcements" label="Announcements" icon={Megaphone} />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Activity + Top Classes + Promo */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Recent Activity */}
        <div className="card p-5">
          <CardHeader icon={Activity} title="Recent Activity" />
          <ul className="space-y-4">
            {data.activities.length === 0 && <li className="text-sm text-muted">Nothing yet.</li>}
            {data.activities.map((a, i) => {
              const M = activityIcon(a.action);
              const then = new Date(a.created_at.replace(" ", "T")).getTime();
              const mins = Math.max(1, Math.round((Date.now() - then) / 60000));
              const ago = mins < 60 ? `${mins}m ago` : mins < 1440 ? `${Math.round(mins / 60)}h ago` : `${Math.round(mins / 1440)}d ago`;
              return (
                <li key={i} className="flex items-center gap-3">
                  <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1", M.cls)}>
                    <M.icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{a.action}</p>
                    <p className="text-xs text-muted">{a.name ?? "System"} · {ago}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Top Classes */}
        <div className="card p-5">
          <CardHeader icon={ClipboardCheck} title="Top Classes" viewAllHref="/attendance" />
          <ul className="space-y-4">
            {data.classStats.length === 0 && <li className="text-sm text-muted">No attendance data yet.</li>}
            {data.classStats.map((c) => (
              <li key={c.id}>
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">{c.name}</p>
                  <span className="shrink-0 text-xs font-bold text-brand">{c.pct}%</span>
                </div>
                <p className="mt-0.5 text-xs text-muted">Active · {c.students} students</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full bg-gradient-brand" style={{ width: `${c.pct ?? 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Promo card */}
        <div className="relative overflow-hidden rounded-2xl bg-[#140b0b] p-5 text-white">
          <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-brand/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-accent/25 blur-3xl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/genius-minds-mark.png" alt="" className="pointer-events-none absolute bottom-4 right-4 h-14 w-auto opacity-90 drop-shadow-[0_0_25px_rgba(240,80,60,0.6)]" />
          <h3 className="relative max-w-[220px] font-display text-xl font-bold leading-snug">
            Build a Smarter School Future
          </h3>
          <p className="relative mt-2 max-w-[230px] text-sm leading-relaxed text-white/70">
            With Genius Minds, manage students, academics and fees — all in one place.
          </p>
          <Link href="/students" className="relative mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-strong">
            Get Started <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <div className="relative mt-5 flex items-center gap-4 text-[11px] font-medium text-white/70">
            <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Secure</span>
            <span className="flex items-center gap-1"><Zap className="h-3.5 w-3.5 text-amber-300" /> Fast</span>
            <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-brand" /> Reliable</span>
          </div>
        </div>
      </div>
    </div>
  );
}