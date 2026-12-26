"use client";

import { useMemo } from "react";
import { CalendarClock } from "lucide-react";
import { EmptyState } from "@/components/ui";
import { useStore, getMyStudents } from "@/lib/store";
import { DAY_NAMES, cn } from "@/lib/utils";

const PERIODS = [
  { p: 1, time: "09:00 – 09:45" }, { p: 2, time: "09:50 – 10:35" }, { p: 3, time: "10:55 – 11:40" },
  { p: 4, time: "11:45 – 12:30" }, { p: 5, time: "13:20 – 14:05" }, { p: 6, time: "14:10 – 14:55" },
];
const DAYS = [1, 2, 3, 4, 5, 6];

export default function MyTimetablePage() {
  const { db, user } = useStore();
  const timetables = useMemo(() => {
    if (!db || !user) return null;
    return getMyStudents(db, user)
      .filter((k) => k.section_id)
      .map((k) => ({
        kid: k,
        slots: db.timetable
          .filter((t) => t.section_id === k.section_id)
          .map((t) => ({
            day: t.day, period: t.period,
            subject: db.subjects.find((s) => s.id === t.subject_id)?.name ?? null,
            teacher: db.staff.find((s) => s.id === t.staff_id)?.first_name + " " + db.staff.find((s) => s.id === t.staff_id)?.last_name || null,
          })),
      }));
  }, [db, user]);

  if (!db || !user || !timetables) return <div className="skeleton h-40" />;

  if (timetables.length === 0) {
    return (
      <div className="card">
        <EmptyState icon={CalendarClock} title="No timetable yet" message={getMyStudents(db, user).length === 0 ? "Your account is not linked to a student record yet. Please contact the school office." : "The timetable for your class has not been published."} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {timetables.map(({ kid, slots }) => {
        const at = (d: number, p: number) => slots.find((s) => s.day === d && s.period === p) ?? null;
        return (
          <div key={kid.id} className="animate-fade-up">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-foreground">
                {kid.class_name}-{kid.section_name} — {kid.first_name} {kid.last_name}
              </h2>
              <p className="flex items-center gap-1.5 text-xs text-muted"><CalendarClock className="h-3.5 w-3.5" /> Mon–Sat · 6 periods</p>
            </div>
            <div className="card overflow-x-auto p-4">
              <table className="w-full min-w-[720px] border-separate border-spacing-1.5 text-sm">
                <thead>
                  <tr>
                    <th className="w-28 p-2 text-left text-xs font-semibold uppercase text-muted">Period</th>
                    {DAYS.map((d) => <th key={d} className="p-2 text-xs font-semibold uppercase text-muted">{DAY_NAMES[d].slice(0, 3)}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {PERIODS.map(({ p, time }) => (
                    <tr key={p}>
                      <td className="p-2">
                        <p className="text-sm font-semibold text-foreground">P{p}</p>
                        <p className="text-[11px] text-muted">{time}</p>
                      </td>
                      {DAYS.map((d) => {
                        const slot = at(d, p);
                        return (
                          <td key={d}>
                            <div className={cn(
                              "flex h-[52px] w-full flex-col justify-center rounded-xl border px-2",
                              slot?.subject ? "border-line bg-surface-2/60" : "border-dashed border-line",
                            )}>
                              {slot?.subject ? (
                                <>
                                  <p className="truncate text-xs font-semibold text-foreground">{slot.subject}</p>
                                  <p className="truncate text-[11px] text-muted">{slot.teacher ?? "—"}</p>
                                </>
                              ) : (
                                <span className="text-xs text-muted">free</span>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
