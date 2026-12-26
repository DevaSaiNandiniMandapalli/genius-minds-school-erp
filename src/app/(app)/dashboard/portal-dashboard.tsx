"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ClipboardCheck, IndianRupee, Award, CalendarDays, Megaphone, Users } from "lucide-react";
import type { SessionUser } from "@/lib/store";
import { useStore, getMyStudents, todayISO } from "@/lib/store";
import { StatCard, Badge, EmptyState, Avatar } from "@/components/ui";
import { WelcomeBanner } from "@/components/welcome-banner";
import { formatMoney, formatDate, DAY_NAMES } from "@/lib/utils";

export function PortalDashboard({ user }: { user: SessionUser }) {
  const { db } = useStore();
  const data = useMemo(() => {
    if (!db) return null;
    const children = getMyStudents(db, user);
    if (children.length === 0) return { children };
    const primary = children[0];
    const today = todayISO();

    const attRows = db.student_attendance.filter((a) => a.student_id === primary.id);
    const present = attRows.filter((a) => a.status !== "absent").length;
    const att = { total: attRows.length, present, pct: attRows.length ? Math.round((present / attRows.length) * 100) : 0 };

    const due = db.fee_invoices
      .filter((i) => i.student_id === primary.id && i.status !== "paid")
      .reduce((a, i) => a + (i.amount - db.payments.filter((p) => p.invoice_id === i.id).reduce((x, p) => x + p.amount, 0)), 0);

    const upcoming = db.exams
      .filter((e) => e.end_date >= today && e.status !== "completed")
      .sort((a, b) => (a.start_date < b.start_date ? -1 : 1));
    const nextExam = upcoming.find((e) => e.status === "ongoing") ?? upcoming[0] ?? null;

    const jsDay = new Date().getDay();
    const timetable = jsDay === 0 || !primary.section_id ? [] : db.timetable
      .filter((t) => t.section_id === primary.section_id && t.day === jsDay)
      .sort((a, b) => a.period - b.period)
      .map((t) => ({
        period: t.period,
        start_time: t.start_time,
        subject: db.subjects.find((s) => s.id === t.subject_id)?.name ?? null,
        teacher: db.staff.find((s) => s.id === t.staff_id)?.first_name + " " + db.staff.find((s) => s.id === t.staff_id)?.last_name || null,
      }));

    const audiences = user.role === "parent" ? ["all", "parents"] : ["all", "students"];
    const announcements = db.announcements
      .filter((a) => audiences.includes(a.audience))
      .sort((a, b) => b.pinned - a.pinned || (a.created_at < b.created_at ? 1 : -1))
      .slice(0, 4);

    const siblings = children.slice(1).map((c) => {
      const rows = db.student_attendance.filter((a) => a.student_id === c.id);
      const pr = rows.filter((a) => a.status !== "absent").length;
      const d = db.fee_invoices
        .filter((i) => i.student_id === c.id && i.status !== "paid")
        .reduce((a, i) => a + (i.amount - db.payments.filter((p) => p.invoice_id === i.id).reduce((x, p) => x + p.amount, 0)), 0);
      return { child: c, pct: rows.length ? Math.round((pr / rows.length) * 100) : 0, due: d };
    });

    return { children, primary, att, due, nextExam, timetable, announcements, siblings, day: jsDay };
  }, [db, user]);

  if (!data) return null;

  if (data.children.length === 0 || !data.primary) {
    return (
      <div className="card animate-fade-up">
        <EmptyState icon={Users} title="No student linked yet" message="Your account is not linked to a student record. Please contact the school office." />
      </div>
    );
  }

  const { primary, att, due, nextExam, timetable, announcements, siblings, day } = data;
  const primaryName = `${primary.first_name} ${primary.last_name}`;

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-bold text-foreground lg:text-[28px]">
          Hello, {user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      {/* Child summary */}
      <div className="card flex flex-wrap items-center gap-4 p-5 animate-fade-up">
        <Avatar name={primaryName} id={primary.id} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold text-foreground">{primaryName}</p>
          <p className="text-sm text-muted">
            {primary.class_name ? `${primary.class_name} · Section ${primary.section_name}` : "Class not assigned"} · {primary.admission_no}
          </p>
        </div>
        {data.children.length > 1 && <Badge tone="info">{data.children.length} students linked</Badge>}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Attendance" value={`${att.pct}%`} sub={`${att.present} of ${att.total} working days`} icon={ClipboardCheck} tone={att.pct >= 85 ? "success" : att.pct >= 70 ? "warning" : "danger"} href="/my/attendance" />
        <StatCard label="Fees Due" value={formatMoney(due)} sub={due > 0 ? "Payment pending" : "All clear"} icon={IndianRupee} tone={due > 0 ? "danger" : "success"} href="/my/fees" />
        <StatCard label="Next Exam" value={nextExam ? nextExam.status === "ongoing" ? "Happening now" : formatDate(nextExam.start_date) : "—"} sub={nextExam?.name ?? "No exams scheduled"} icon={Award} tone="info" href="/my/results" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Today's timetable */}
        <div className="card p-5 animate-fade-up">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-foreground">Today's classes</h2>
              <p className="text-xs text-muted">{day === 0 ? "Sunday" : DAY_NAMES[day]}</p>
            </div>
            <CalendarDays className="h-4 w-4 text-muted" />
          </div>
          {timetable.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">{day === 0 ? "It's Sunday — enjoy the break!" : "No classes scheduled today."}</p>
          ) : (
            <ul className="space-y-2.5">
              {timetable.map((t) => (
                <li key={t.period} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/40 px-3.5 py-2.5">
                  <span className="flex h-8 w-12 items-center justify-center rounded-lg bg-gradient-brand text-[11px] font-bold text-white">{t.start_time}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{t.subject ?? "Free period"}</p>
                    <p className="text-xs text-muted">{t.teacher ?? ""}</p>
                  </div>
                  <span className="text-xs text-muted">P{t.period}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Announcements */}
        <div className="card p-5 animate-fade-up">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-foreground">Announcements</h2>
            <Link href="/announcements" className="text-xs font-semibold text-brand hover:underline">View all</Link>
          </div>
          <ul className="space-y-3">
            {announcements.length === 0 && <li className="text-sm text-muted">No announcements yet.</li>}
            {announcements.map((a) => (
              <li key={a.id} className="rounded-xl border border-line bg-surface-2/50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                    <Megaphone className="h-3.5 w-3.5 shrink-0 text-brand" /> {a.title}
                  </p>
                  {a.pinned === 1 && <Badge tone="brand">Pinned</Badge>}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted">{a.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Additional children */}
      {siblings.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {siblings.map(({ child, pct, due: d }) => (
            <div key={child.id} className="card flex items-center gap-3 p-4 animate-fade-up">
              <Avatar name={`${child.first_name} ${child.last_name}`} id={child.id} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{child.first_name} {child.last_name}</p>
                <p className="text-xs text-muted">{child.class_name} {child.section_name} · {pct}% attendance</p>
              </div>
              {d > 0 && <Badge tone="danger">{formatMoney(d)}</Badge>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
