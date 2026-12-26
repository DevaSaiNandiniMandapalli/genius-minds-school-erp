"use client";

import { useMemo, useState } from "react";
import { Loader2, CalendarClock } from "lucide-react";
import { btnPrimary, btnSecondary, inputCls, labelCls } from "@/components/ui";
import { Modal } from "@/components/modal";
import { toast } from "@/components/toast";
import { useStore } from "@/lib/store";
import { cn, DAY_NAMES } from "@/lib/utils";

interface Sec { id: string; name: string; class_name: string }
interface Sub { id: string; name: string; class_id: string }
interface Sta { id: string; name: string }
interface Slot { day: number; period: number; subject_id: string | null; staff_id: string | null; subject: string | null; code: string | null; teacher: string | null }

const PERIODS = [
  { p: 1, time: "09:00 – 09:45" }, { p: 2, time: "09:50 – 10:35" }, { p: 3, time: "10:55 – 11:40" },
  { p: 4, time: "11:45 – 12:30" }, { p: 5, time: "13:20 – 14:05" }, { p: 6, time: "14:10 – 14:55" },
];
const DAYS = [1, 2, 3, 4, 5, 6];

export function TimetableClient({ sections, subjects, staff, canEdit }: {
  sections: Sec[]; subjects: Sub[]; staff: Sta[]; canEdit: boolean;
}) {
  const { db, saveTimetableSlot } = useStore();
  const [sectionId, setSectionId] = useState(sections[0]?.id ?? "");
  const [editing, setEditing] = useState<{ day: number; period: number; current: Slot | null } | null>(null);

  const slots = useMemo<Slot[] | null>(() => {
    if (!db) return null;
    return db.timetable
      .filter((t) => t.section_id === sectionId)
      .sort((a, b) => a.day - b.day || a.period - b.period)
      .map((t) => {
        const sub = db.subjects.find((s) => s.id === t.subject_id);
        const sta = db.staff.find((s) => s.id === t.staff_id);
        return {
          day: t.day, period: t.period, subject_id: t.subject_id, staff_id: t.staff_id,
          subject: sub?.name ?? null, code: sub?.code ?? null,
          teacher: sta ? sta.first_name + " " + sta.last_name : null,
        };
      });
  }, [db, sectionId]);

  const at = (day: number, period: number) => slots?.find((s) => s.day === day && s.period === period) ?? null;

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-4 animate-fade-up">
        <div className="min-w-[220px] flex-1">
          <label className="sr-only" htmlFor="tsec">Section</label>
          <select id="tsec" value={sectionId} onChange={(e) => setSectionId(e.target.value)} className={inputCls}>
            {sections.map((s) => <option key={s.id} value={s.id}>{s.class_name} — {s.name}</option>)}
          </select>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted"><CalendarClock className="h-3.5 w-3.5" /> Monday – Saturday · 6 periods</p>
      </div>

      <div className="card overflow-x-auto p-4 animate-fade-up">
        {slots === null ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-12" />)}</div>
        ) : (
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
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => canEdit && setEditing({ day: d, period: p, current: slot })}
                          className={cn(
                            "h-[52px] w-full rounded-xl border px-2 text-left transition-all",
                            slot?.subject
                              ? "border-line bg-surface-2/60 hover:border-brand/50"
                              : "border-dashed border-line text-muted hover:border-brand/40",
                            canEdit ? "cursor-pointer" : "cursor-default",
                          )}
                        >
                          {slot?.subject ? (
                            <>
                              <p className="truncate text-xs font-semibold text-foreground">{slot.subject}</p>
                              <p className="truncate text-[11px] text-muted">{slot.teacher ?? "—"}</p>
                            </>
                          ) : (
                            <span className="text-xs">{canEdit ? "+ set" : "free"}</span>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <SlotModal
          sectionId={sectionId}
          edit={editing}
          subjects={subjects}
          staff={staff}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); }}
        />
      )}
    </div>
  );
}

function SlotModal({ sectionId, edit, subjects, staff, onClose, onSaved }: {
  sectionId: string; edit: { day: number; period: number; current: Slot | null };
  subjects: Sub[]; staff: Sta[]; onClose: () => void; onSaved: () => void;
}) {
  const { saveTimetableSlot } = useStore();
  const [subjectId, setSubjectId] = useState(edit.current?.subject_id ?? "");
  const [staffId, setStaffId] = useState(edit.current?.staff_id ?? "");
  const [saving, setSaving] = useState(false);
  const relevant = subjects;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    saveTimetableSlot(sectionId, edit.day, edit.period, subjectId || null, staffId || null);
    setSaving(false);
    toast("success", "Timetable updated");
    onSaved();
  }

  return (
    <Modal open onClose={onClose} title={`${DAY_NAMES[edit.day]} · Period ${edit.period}`}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className={labelCls} htmlFor="slot-sub">Subject</label>
          <select id="slot-sub" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className={`mt-1.5 ${inputCls}`}>
            <option value="">— Free period —</option>
            {relevant.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="slot-sta">Teacher</label>
          <select id="slot-sta" value={staffId} onChange={(e) => setStaffId(e.target.value)} className={`mt-1.5 ${inputCls}`}>
            <option value="">— None —</option>
            {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save slot</button>
        </div>
      </form>
    </Modal>
  );
}