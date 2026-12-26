"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, Clock, Save, Loader2, CalendarDays, History } from "lucide-react";
import { Badge, btnPrimary, btnSecondary, inputCls, labelCls } from "@/components/ui";
import { toast } from "@/components/toast";
import { useStore, todayISO } from "@/lib/store";
import { cn, formatDate, avatarColor, initials } from "@/lib/utils";

interface Section { id: string; name: string; class_name: string }
type Status = "present" | "absent" | "late";

const statusMeta: Record<Status, { icon: typeof CheckCircle2; cls: string; ring: string }> = {
  present: { icon: CheckCircle2, cls: "text-success", ring: "border-success/40 bg-success/10" },
  absent: { icon: XCircle, cls: "text-danger", ring: "border-danger/40 bg-danger/10" },
  late: { icon: Clock, cls: "text-warning", ring: "border-warning/40 bg-warning/10" },
};

export function AttendanceClient({ sections }: { sections: Section[] }) {
  const { db, markAttendance } = useStore();
  const [sectionId, setSectionId] = useState(sections[0]?.id ?? "");
  const [date, setDate] = useState(todayISO());
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [saving, setSaving] = useState(false);

  const roster = useMemo(() => {
    if (!db || !sectionId) return null;
    return db.students
      .filter((s) => s.section_id === sectionId && s.status === "active")
      .sort((a, b) => a.first_name.localeCompare(b.first_name))
      .map((s) => {
        const saved = db.student_attendance.find((a) => a.student_id === s.id && a.date === date);
        return { id: s.id, first_name: s.first_name, last_name: s.last_name, admission_no: s.admission_no, saved: saved?.status ?? null };
      });
  }, [db, sectionId, date]);

  const current = (id: string): Status => statuses[id] ?? (roster?.find((r) => r.id === id)?.saved as Status) ?? "present";

  const history = useMemo(() => {
    if (!db || !sectionId) return [];
    const studentIds = new Set(db.students.filter((s) => s.section_id === sectionId).map((s) => s.id));
    const byDate = new Map<string, { total: number; present: number; late: number; absent: number }>();
    for (const a of db.student_attendance) {
      if (!studentIds.has(a.student_id)) continue;
      const h = byDate.get(a.date) ?? { total: 0, present: 0, late: 0, absent: 0 };
      h.total++;
      if (a.status === "present") h.present++;
      else if (a.status === "late") h.late++;
      else h.absent++;
      byDate.set(a.date, h);
    }
    return [...byDate.entries()]
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .slice(0, 10)
      .map(([d, v]) => ({ date: d, ...v }));
  }, [db, sectionId]);

  function save() {
    if (!roster?.length) return;
    setSaving(true);
    markAttendance(sectionId, date, roster.map((r) => ({ studentId: r.id, status: current(r.id) })));
    setStatuses({});
    setSaving(false);
    toast("success", `Attendance saved for ${roster.length} students`);
  }

  const counts = { present: 0, absent: 0, late: 0 };
  for (const r of roster ?? []) counts[current(r.id)]++;
  const marked = roster?.length ?? 0;

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="card flex flex-wrap items-end gap-4 p-4 animate-fade-up">
        <div className="min-w-[200px] flex-1">
          <label className={labelCls} htmlFor="sec">Section</label>
          <select id="sec" value={sectionId} onChange={(e) => { setSectionId(e.target.value); setStatuses({}); }} className={`mt-1.5 ${inputCls}`}>
            {sections.map((s) => <option key={s.id} value={s.id}>{s.class_name} — {s.name}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="dt">Date</label>
          <input id="dt" type="date" value={date} max={todayISO()} onChange={(e) => { setDate(e.target.value); setStatuses({}); }} className={`mt-1.5 ${inputCls}`} />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => { const next: Record<string, Status> = {}; for (const r of roster ?? []) next[r.id] = "present"; setStatuses(next); }} className={btnSecondary}>All present</button>
          <button onClick={save} disabled={saving || marked === 0} className={btnPrimary}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
          </button>
        </div>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap items-center gap-2 text-sm animate-fade-up">
        <Badge tone="success">Present {counts.present}</Badge>
        <Badge tone="warning">Late {counts.late}</Badge>
        <Badge tone="danger">Absent {counts.absent}</Badge>
        <span className="text-xs text-muted">{marked} students on roster</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Roster */}
        <div className="card overflow-hidden lg:col-span-2 animate-fade-up">
          {roster === null ? (
            <div className="space-y-3 p-5">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-14" />)}</div>
          ) : roster.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted">No active students in this section.</p>
          ) : (
            <ul className="divide-y divide-line/60">
              {roster.map((r) => {
                const cur = current(r.id);
                const name = `${r.first_name} ${r.last_name}`;
                return (
                  <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: avatarColor(r.id + name) }}>
                      {initials(name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{name}</p>
                      <p className="font-mono text-[11px] text-muted">{r.admission_no}</p>
                    </div>
                    <div className="flex gap-1.5" role="radiogroup" aria-label={`Attendance for ${name}`}>
                      {(Object.keys(statusMeta) as Status[]).map((s) => {
                        const M = statusMeta[s];
                        const active = cur === s;
                        return (
                          <button key={s} type="button" role="radio" aria-checked={active} aria-label={s}
                            onClick={() => setStatuses((prev) => ({ ...prev, [r.id]: s }))}
                            className={cn("flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold capitalize transition-all",
                              active ? `${M.ring} ${M.cls}` : "border-line text-muted hover:text-foreground")}>
                            <M.icon className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">{s}</span>
                          </button>
                        );
                      })}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* History */}
        <div className="card p-5 animate-fade-up">
          <h2 className="mb-4 flex items-center gap-2 font-display text-sm font-bold text-foreground">
            <History className="h-4 w-4 text-muted" /> Last 10 marked days
          </h2>
          {history.length === 0 ? (
            <p className="text-sm text-muted">No attendance history for this section yet.</p>
          ) : (
            <ul className="space-y-2">
              {history.map((h) => {
                const pct = Math.round(((h.present + h.late) / Math.max(h.total, 1)) * 100);
                return (
                  <li key={h.date} className="rounded-xl border border-line bg-surface-2/40 px-3.5 py-2.5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-foreground"><CalendarDays className="h-3.5 w-3.5 text-muted" /> {formatDate(h.date)}</span>
                      <span className={cn("text-sm font-bold", pct >= 85 ? "text-success" : pct >= 70 ? "text-warning" : "text-danger")}>{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
                      <div className={cn("h-full rounded-full", pct >= 85 ? "bg-success" : pct >= 70 ? "bg-warning" : "bg-danger")} style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-1 text-[11px] text-muted">{h.present} present · {h.late} late · {h.absent} absent</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
