"use client";

import { useMemo } from "react";
import { Award } from "lucide-react";
import { Avatar, Badge, EmptyState } from "@/components/ui";
import { useStore, getMyStudents } from "@/lib/store";

function grade(pct: number): { label: string; tone: "success" | "info" | "warning" | "danger" } {
  if (pct >= 80) return { label: "A", tone: "success" };
  if (pct >= 65) return { label: "B", tone: "info" };
  if (pct >= 50) return { label: "C", tone: "warning" };
  if (pct >= 40) return { label: "D", tone: "warning" };
  return { label: "F", tone: "danger" };
}

export default function MyResultsPage() {
  const { db, user } = useStore();
  const results = useMemo(() => {
    if (!db || !user) return null;
    return getMyStudents(db, user).map((k) => {
      const marks = db.marks
        .filter((m) => m.student_id === k.id)
        .map((m) => ({
          exam_id: m.exam_id,
          exam_name: db.exams.find((e) => e.id === m.exam_id)?.name ?? "",
          term: db.exams.find((e) => e.id === m.exam_id)?.term ?? "",
          start: db.exams.find((e) => e.id === m.exam_id)?.start_date ?? "",
          subject: db.subjects.find((s) => s.id === m.subject_id)?.name ?? "",
          marks_obtained: m.marks_obtained,
          max_marks: m.max_marks,
        }))
        .sort((a, b) => (a.start < b.start ? 1 : -1) || a.subject.localeCompare(b.subject));
      return { kid: k, marks };
    });
  }, [db, user]);

  if (!db || !user || !results) return <div className="skeleton h-40" />;

  if (results.length === 0) {
    return (
      <div className="card">
        <EmptyState icon={Award} title="No student linked" message="Your account is not linked to a student record yet. Please contact the school office." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {results.map(({ kid, marks }) => {
        const byExam = new Map<string, typeof marks>();
        for (const m of marks) {
          if (!byExam.has(m.exam_id)) byExam.set(m.exam_id, []);
          byExam.get(m.exam_id)!.push(m);
        }
        return (
          <div key={kid.id} className="animate-fade-up">
            <div className="mb-3 flex items-center gap-3">
              <Avatar name={`${kid.first_name} ${kid.last_name}`} id={kid.id} size="sm" />
              <div>
                <h2 className="font-display text-base font-bold text-foreground">{kid.first_name} {kid.last_name}</h2>
                <p className="text-xs text-muted">{kid.admission_no}{kid.class_name ? ` · ${kid.class_name}-${kid.section_name}` : ""}</p>
              </div>
            </div>

            {byExam.size === 0 ? (
              <div className="card"><EmptyState icon={Award} title="No results yet" message="Results will appear here once teachers publish exam marks." /></div>
            ) : (
              <div className="space-y-4">
                {[...byExam.entries()].map(([examId, rows]) => {
                  const graded = rows.filter((r) => r.marks_obtained !== null);
                  const totalObt = graded.reduce((a, r) => a + (r.marks_obtained ?? 0), 0);
                  const totalMax = graded.reduce((a, r) => a + r.max_marks, 0);
                  const pct = totalMax ? Math.round((totalObt / totalMax) * 100) : 0;
                  const g = grade(pct);
                  return (
                    <div key={examId} className="card p-5">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display text-sm font-bold text-foreground">{rows[0].exam_name}</h3>
                          <p className="text-xs text-muted">{rows[0].term}</p>
                        </div>
                        {graded.length > 0 && (
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="font-display text-xl font-bold text-foreground">{totalObt}/{totalMax}</p>
                              <p className="text-xs text-muted">{pct}% overall</p>
                            </div>
                            <Badge tone={g.tone}>{g.label}</Badge>
                          </div>
                        )}
                      </div>
                      <ul className="space-y-2">
                        {rows.map((r, i) => {
                          const p = r.marks_obtained === null ? null : Math.round((r.marks_obtained / r.max_marks) * 100);
                          const rg = p !== null ? grade(p) : null;
                          const toneCls = rg ? (rg.tone === "success" ? "text-success" : rg.tone === "info" ? "text-info" : rg.tone === "warning" ? "text-warning" : "text-danger") : "";
                          return (
                            <li key={i} className="flex items-center gap-3">
                              <span className="w-28 truncate text-sm font-medium text-foreground">{r.subject}</span>
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                                <div className="h-full rounded-full bg-gradient-brand" style={{ width: `${p ?? 0}%` }} />
                              </div>
                              <span className="w-16 text-right text-sm font-semibold text-foreground">{r.marks_obtained ?? "—"}/{r.max_marks}</span>
                              {rg && <span className={`w-8 text-right text-sm font-bold ${toneCls}`}>{rg.label}</span>}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
