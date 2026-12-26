"use client";

import { useMemo, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { btnPrimary, inputCls, Avatar } from "@/components/ui";
import { toast } from "@/components/toast";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface Sec { id: string; name: string; class_name: string }

export function MarksClient({ examId, sections }: { examId: string; sections: Sec[] }) {
  const { db, saveMarks } = useStore();
  const [sectionId, setSectionId] = useState(sections[0]?.id ?? "");
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const data = useMemo(() => {
    if (!db || !sectionId) return null;
    const sec = db.sections.find((s) => s.id === sectionId);
    if (!sec) return null;
    const subjects = db.subjects.filter((s) => s.class_id === sec.class_id).sort((a, b) => a.name.localeCompare(b.name));
    const students = db.students
      .filter((s) => s.section_id === sectionId && s.status === "active")
      .sort((a, b) => a.first_name.localeCompare(b.first_name))
      .map((s) => ({ id: s.id, name: `${s.first_name} ${s.last_name}`, admission_no: s.admission_no }));
    const marks = db.marks.filter((m) => m.exam_id === examId);
    const initial: Record<string, string> = {};
    for (const m of marks) {
      if (m.marks_obtained !== null) initial[`${m.student_id}|${m.subject_id}`] = String(m.marks_obtained);
    }
    return { subjects, students, marks, initial };
  }, [db, sectionId, examId]);

  const vals = values && Object.keys(values).length > 0 ? values : data?.initial ?? {};
  const dirty = Object.keys(values).length > 0;

  const stats = useMemo(() => {
    if (!data) return null;
    const entered = data.marks.filter((m) => m.marks_obtained !== null).length;
    return { entered, cells: data.students.length * data.subjects.length };
  }, [data]);

  function save() {
    if (!data) return;
    setSaving(true);
    const records = [];
    for (const st of data.students) {
      for (const sub of data.subjects) {
        const raw = vals[`${st.id}|${sub.id}`]?.trim();
        records.push({ studentId: st.id, subjectId: sub.id, marks: raw === "" || raw === undefined ? null : Math.max(0, Math.min(100, Number(raw))) });
      }
    }
    saveMarks(examId, 100, records);
    setValues({});
    setSaving(false);
    toast("success", `Marks saved (${records.length} entries)`);
  }

  function grade(pct: number): { label: string; cls: string } {
    if (pct >= 90) return { label: "A+", cls: "text-success" };
    if (pct >= 80) return { label: "A", cls: "text-success" };
    if (pct >= 70) return { label: "B", cls: "text-info" };
    if (pct >= 60) return { label: "C", cls: "text-warning" };
    if (pct >= 40) return { label: "D", cls: "text-warning" };
    return { label: "F", cls: "text-danger" };
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-4 animate-fade-up">
        <div className="min-w-[220px] flex-1">
          <label className="sr-only" htmlFor="msec">Section</label>
          <select id="msec" value={sectionId} onChange={(e) => { setSectionId(e.target.value); setValues({}); }} className={inputCls}>
            {sections.map((s) => <option key={s.id} value={s.id}>{s.class_name} — {s.name}</option>)}
          </select>
        </div>
        {stats && <p className="text-xs text-muted">{stats.entered}/{stats.cells} entries filled</p>}
        <button onClick={save} disabled={saving || !data || !dirty} className={btnPrimary}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save marks
        </button>
      </div>

      <div className="card overflow-x-auto p-4 animate-fade-up">
        {!data ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-12" />)}</div>
        ) : data.students.length === 0 || data.subjects.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">This section needs active students and subjects before marks can be entered.</p>
        ) : (
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                <th className="py-2.5 pr-4 font-semibold">Student</th>
                {data.subjects.map((s) => <th key={s.id} className="px-2 py-2.5 text-center font-semibold" title={s.name}>{s.code}</th>)}
                <th className="px-2 py-2.5 text-center font-semibold">Total</th>
                <th className="px-2 py-2.5 text-center font-semibold">Grade</th>
              </tr>
            </thead>
            <tbody>
              {data.students.map((st) => {
                let total = 0; let filled = 0;
                for (const sub of data.subjects) {
                  const raw = vals[`${st.id}|${sub.id}`];
                  if (raw !== undefined && raw !== "") { total += Number(raw); filled++; }
                }
                const rowPct = filled ? Math.round(total / filled) : null;
                const g = rowPct !== null ? grade(rowPct) : null;
                return (
                  <tr key={st.id} className="border-b border-line/60 last:border-0">
                    <td className="py-2 pr-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={st.name} id={st.id} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{st.name}</p>
                          <p className="font-mono text-[10px] text-muted">{st.admission_no}</p>
                        </div>
                      </div>
                    </td>
                    {data.subjects.map((sub) => {
                      const key = `${st.id}|${sub.id}`;
                      return (
                        <td key={sub.id} className="px-1.5 py-2">
                          <input
                            type="number" min={0} max={100} inputMode="numeric"
                            value={vals[key] ?? ""}
                            aria-label={`${st.name} — ${sub.name}`}
                            onChange={(e) => {
                              const v = e.target.value;
                              if (v !== "" && (Number(v) < 0 || Number(v) > 100)) return;
                              setValues((prev) => ({ ...(prev || {}), [key]: v }));
                            }}
                            className="w-16 rounded-lg border border-line bg-surface px-2 py-1.5 text-center text-sm text-foreground focus:border-brand"
                          />
                        </td>
                      );
                    })}
                    <td className="px-2 py-2 text-center font-semibold text-foreground">{filled ? total : "—"}</td>
                    <td className={cn("px-2 py-2 text-center font-bold", g?.cls ?? "text-muted")}>{g?.label ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
