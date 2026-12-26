"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, Plus, Loader2, ClipboardList, ChevronRight } from "lucide-react";
import { Badge, EmptyState, btnPrimary, btnSecondary, inputCls, labelCls, statusTone } from "@/components/ui";
import { Modal } from "@/components/modal";
import { toast } from "@/components/toast";
import { useStore, todayISO } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export function ExamsClient({ canCreate }: { canCreate: boolean }) {
  const { db, addExam } = useStore();
  const [createOpen, setCreateOpen] = useState(false);

  const exams = db
    ? [...db.exams]
        .sort((a, b) => (a.start_date < b.start_date ? 1 : -1))
        .map((e) => ({ ...e, marks_entered: db.marks.filter((m) => m.exam_id === e.id).length }))
    : null;

  return (
    <div className="space-y-4">
      {canCreate && (
        <div className="flex justify-end animate-fade-up">
          <button onClick={() => setCreateOpen(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Schedule exam</button>
        </div>
      )}

      {exams === null ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-20" />)}</div>
      ) : exams.length === 0 ? (
        <div className="card">
          <EmptyState icon={Award} title="No exams scheduled" message="Schedule an examination to begin entering marks.">
            {canCreate && <button onClick={() => setCreateOpen(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Schedule exam</button>}
          </EmptyState>
        </div>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {exams.map((e) => (
            <li key={e.id} className="card p-5 animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-foreground">{e.name}</h3>
                    <Badge tone={statusTone(e.status)}>{e.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted">{e.term} · {formatDate(e.start_date)} – {formatDate(e.end_date)}</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-info/10 text-info"><Award className="h-5 w-5" /></span>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <ClipboardList className="h-3.5 w-3.5" /> {e.marks_entered} mark entries
                </p>
                <Link href={`/academics/exams/marks?id=${e.id}`} className="flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
                  Enter / view marks <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}

      <CreateExamModal open={createOpen} onClose={() => setCreateOpen(false)} onAdd={addExam} />
    </div>
  );
}

function CreateExamModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (name: string, term: string, startDate: string, endDate: string) => { ok: boolean; error?: string } }) {
  const [form, setForm] = useState({ name: "", term: "Term 1", start_date: todayISO(), end_date: todayISO() });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setSaving(true);
    const res = onAdd(form.name, form.term, form.start_date, form.end_date);
    setSaving(false);
    if (!res.ok) { setError(res.error ?? "Could not schedule exam."); return; }
    toast("success", "Exam scheduled");
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Schedule exam">
      <form onSubmit={submit} className="space-y-4">
        <div><label className={labelCls} htmlFor="en">Exam name *</label>
          <input id="en" required minLength={3} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Term 3 Examination" className={`mt-1.5 ${inputCls}`} /></div>
        <div><label className={labelCls} htmlFor="et">Term *</label>
          <input id="et" required value={form.term} onChange={(e) => setForm((f) => ({ ...f, term: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={labelCls} htmlFor="es">Start date *</label>
            <input id="es" type="date" required value={form.start_date} onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
          <div><label className={labelCls} htmlFor="ee">End date *</label>
            <input id="ee" type="date" required value={form.end_date} onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
        </div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Schedule</button>
        </div>
      </form>
    </Modal>
  );
}
