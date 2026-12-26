"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  Users, Briefcase, ClipboardCheck, IndianRupee, School,
} from "lucide-react";
import type { SessionUser } from "@/lib/store";
import { useStore, todayISO } from "@/lib/store";
import { StatCard, Badge } from "@/components/ui";
import { AttendanceTrendChart, EnrollmentChart, CollectionsChart } from "@/components/charts";
import { formatMoney } from "@/lib/utils";

function SectionCard({ title, subtitle, children, action }: { title: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="card p-5 animate-fade-up">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-bold text-foreground">{title}</h2>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function timeAgo(ts: string): string {
  const then = new Date(ts.replace(" ", "T")).getTime();
  const mins = Math.max(1, Math.round((Date.now() - then) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function AdminDashboard({ user }: { user: SessionUser }) {
  const { db } = useStore();
  const isAdmin = user.role === "admin";
  const today = todayISO();

  const data = useMemo(() => {
    if (!db) return null;
    const active = db.students.filter((s) => s.status === "active");
    const todayAtt = db.student_attendance.filter((a) => a.date === today);
    const presentToday = todayAtt.filter((a) => a.status !== "absent").length;

    const trendMap = new Map<string, { total: number; present: number }>();
    for (const a of db.student_attendance) {
      const t = trendMap.get(a.date) ?? { total: 0, present: 0 };
      t.total++;
      if (a.status !== "absent") t.present++;
      trendMap.set(a.date, t);
    }
    const trend = [...trendMap.entries()]
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .slice(-14)
      .map(([date, t]) => ({ date, pct: Math.round((t.present / t.total) * 100) }));

    const enrollment = db.classes
      .slice()
      .sort((a, b) => a.level - b.level)
      .map((c) => ({ name: c.name, students: active.filter((s) => s.class_id === c.id).length }));

    const monthMap = new Map<string, number>();
    for (const p of db.payments) {
      const m = p.paid_on.slice(0, 7);
      monthMap.set(m, (monthMap.get(m) ?? 0) + p.amount);
    }
    const collections = [...monthMap.entries()]
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .slice(-6)
      .map(([month, amount]) => ({ month, amount: Math.round(amount) }));

    const collected = db.payments.reduce((a, p) => a + p.amount, 0);
    const due = db.fee_invoices
      .filter((i) => i.status === "pending" || i.status === "overdue")
      .reduce((a, i) => a + (i.amount - db.payments.filter((p) => p.invoice_id === i.id).reduce((x, p) => x + p.amount, 0)), 0);

    const audiences = ["all", "teachers"];
    const announcements = db.announcements
      .filter((a) => audiences.includes(a.audience))
      .sort((a, b) => b.pinned - a.pinned || (a.created_at < b.created_at ? 1 : -1))
      .slice(0, 4);

    const activities = db.activities.slice(0, 6).map((a) => ({
      action: a.action,
      name: db.users.find((u) => u.id === a.user_id)?.name ?? null,
      created_at: a.created_at,
    }));

    return {
      stats: {
        students: active.length,
        staff: db.staff.filter((s) => s.status === "active").length,
        sections: db.sections.length,
        todayMarked: todayAtt.length,
        todayTotalStudents: active.length,
        collected,
        due,
        presentToday,
      },
      trend, enrollment, collections, announcements, activities,
    };
  }, [db, today]);

  if (!data) return null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const attendancePct = data.stats.todayMarked ? Math.round((data.stats.presentToday / data.stats.todayMarked) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-bold text-foreground lg:text-[28px]">
          {greeting}, {user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · Here is what is happening at school today.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Students" value={data.stats.students} sub={`Across ${data.stats.sections} sections`} icon={Users} tone="brand" href="/students" />
        <StatCard label="Teaching & Staff" value={data.stats.staff} sub="Active employees" icon={Briefcase} tone="info" href={isAdmin ? "/staff" : undefined} />
        <StatCard label="Today's Attendance" value={`${attendancePct}%`} sub={`${data.stats.todayMarked} of ${data.stats.todayTotalStudents} marked`} icon={ClipboardCheck} tone="success" href="/attendance" />
        {isAdmin ? (
          <StatCard label="Fees Collected" value={formatMoney(data.stats.collected)} sub={`${formatMoney(data.stats.due)} still due`} icon={IndianRupee} tone="warning" href="/fees" />
        ) : (
          <StatCard label="Active Sections" value={data.stats.sections} sub="Assigned across grades" icon={School} tone="warning" />
        )}
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard title="Attendance trend" subtitle="Whole-school daily attendance, last 14 working days">
            {data.trend.length ? <AttendanceTrendChart data={data.trend} /> : <p className="py-16 text-center text-sm text-muted">No attendance recorded yet.</p>}
          </SectionCard>
        </div>
        <SectionCard title="Students by grade" subtitle="Active enrollment">
          <EnrollmentChart data={data.enrollment} />
        </SectionCard>
      </div>

      {/* Finance + announcements */}
      <div className="grid gap-4 lg:grid-cols-3">
        {isAdmin && (
          <div className="lg:col-span-2">
            <SectionCard title="Fee collections" subtitle="Monthly collections, last 6 months"
              action={<Link href="/fees" className="text-xs font-semibold text-brand hover:underline">View fees</Link>}>
              {data.collections.length ? <CollectionsChart data={data.collections} /> : <p className="py-16 text-center text-sm text-muted">No payments recorded yet.</p>}
            </SectionCard>
          </div>
        )}
        <SectionCard title="Announcements" action={<Link href="/announcements" className="text-xs font-semibold text-brand hover:underline">View all</Link>}>
          <ul className="space-y-3">
            {data.announcements.length === 0 && <li className="text-sm text-muted">No announcements yet.</li>}
            {data.announcements.map((a) => (
              <li key={a.id} className="rounded-xl border border-line bg-surface-2/50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">{a.title}</p>
                  {a.pinned === 1 && <Badge tone="brand">Pinned</Badge>}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted">{a.body}</p>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      {/* Recent activity */}
      <SectionCard title="Recent activity" subtitle="Latest actions across the school">
        <ol className="relative space-y-4 border-l border-line pl-5">
          {data.activities.length === 0 && <li className="text-sm text-muted">Nothing yet.</li>}
          {data.activities.map((a, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[26px] top-1 h-2.5 w-2.5 rounded-full bg-gradient-brand ring-4 ring-background" />
              <p className="text-sm text-foreground">{a.action}</p>
              <p className="mt-0.5 text-xs text-muted">{a.name ?? "System"} · {timeAgo(a.created_at)}</p>
            </li>
          ))}
        </ol>
      </SectionCard>
    </div>
  );
}

