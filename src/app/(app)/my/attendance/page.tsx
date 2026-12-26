"use client";

import { useMemo } from "react";
import { ClipboardCheck, CalendarDays } from "lucide-react";
import { Avatar, Badge, EmptyState, StatCard, statusTone } from "@/components/ui";
import { useStore, getMyStudents } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export default function MyAttendancePage() {
  const { db, user } = useStore();
  const data = useMemo(() => {
    if (!db || !user) return null;
    const kids = getMyStudents(db, user);
    return kids.map((k) => {
      const rows = db.student_attendance.filter((a) => a.student_id === k.id).sort((a, b) => (a.date < b.date ? 1 : -1));
      const present = rows.filter((a) => a.status !== "absent").length;
      const absent = rows.filter((a) => a.status === "absent").length;
      return {
        kid: k,
        total: rows.length,
        present: rows.filter((a) => a.status === "present").length,
        late: rows.filter((a) => a.status === "late").length,
        absent,
        pct: rows.length ? Math.round((present / rows.length) * 100) : 0,
        recent: rows.slice(0, 30),
      };
    });
  }, [db, user]);

  if (!db || !user || !data) return <div className="skeleton h-40" />;

  if (data.length === 0) {
    return (
      <div className="card">
        <EmptyState icon={ClipboardCheck} title="No student linked" message="Your account is not linked to a student record yet. Please contact the school office." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {data.map(({ kid, total, present, late, absent, pct, recent }) => (
        <div key={kid.id} className="animate-fade-up">
          <div className="mb-3 flex items-center gap-3">
            <Avatar name={`${kid.first_name} ${kid.last_name}`} id={kid.id} size="sm" />
            <div>
              <h2 className="font-display text-base font-bold text-foreground">{kid.first_name} {kid.last_name}</h2>
              <p className="text-xs text-muted">{kid.admission_no}{kid.class_name ? ` · ${kid.class_name}-${kid.section_name}` : ""}</p>
            </div>
          </div>

          <div className="mb-4 grid gap-4 sm:grid-cols-3">
            <StatCard label="Overall attendance" value={`${pct}%`} sub={`${present} present · ${late} late`} icon={ClipboardCheck} tone={pct >= 85 ? "success" : pct >= 70 ? "warning" : "danger"} />
            <StatCard label="Days recorded" value={String(total)} sub="since admission" icon={CalendarDays} tone="info" />
            <StatCard label="Days absent" value={String(absent)} sub={pct >= 85 ? "Keep it up!" : "Needs attention"} icon={CalendarDays} tone={absent > 5 ? "danger" : "success"} />
          </div>

          <div className="card p-5">
            <h3 className="mb-4 font-display text-sm font-bold text-foreground">Recent days</h3>
            {recent.length === 0 ? (
              <p className="text-sm text-muted">No attendance recorded yet.</p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {recent.map((r) => (
                  <li key={r.id} className="flex items-center justify-between rounded-xl bg-surface-2/50 px-3.5 py-2">
                    <span className="flex items-center gap-2 text-sm text-foreground"><CalendarDays className="h-3.5 w-3.5 text-muted" /> {formatDate(r.date)}</span>
                    <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
