"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users, BookOpen, Loader2, GraduationCap } from "lucide-react";
import { EmptyState, btnPrimary, btnSecondary, inputCls, labelCls } from "@/components/ui";
import { Modal } from "@/components/modal";
import { toast } from "@/components/toast";

interface Cls { id: string; name: string; level: number }
interface Sec { id: string; class_id: string; name: string; teacher: string | null; students: number }
interface Sub { id: string; class_id: string; name: string; code: string }

export function AcademicsClient({ classes, sections, subjects, canManage }: {
  classes: Cls[]; sections: Sec[]; subjects: Sub[]; canManage: boolean;
}) {
  const router = useRouter();
  const [subjFor, setSubjFor] = useState<Cls | null>(null);
  const [classOpen, setClassOpen] = useState(false);

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end animate-fade-up">
          <button onClick={() => setClassOpen(true)} className={btnPrimary}><Plus className="h-4 w-4" /> New class</button>
        </div>
      )}

      {classes.length === 0 ? (
        <div className="card"><EmptyState icon={GraduationCap} title="No classes yet" message="Create your first class to build the academic structure." /></div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {classes.map((c) => {
            const secs = sections.filter((s) => s.class_id === c.id);
            const subs = subjects.filter((s) => s.class_id === c.id);
            return (
              <div key={c.id} className="card p-5 animate-fade-up">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-foreground">{c.name}</h2>
                  {canManage && (
                    <button onClick={() => setSubjFor(c)} className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:text-brand">
                      <Plus className="mr-1 inline h-3.5 w-3.5" /> Subject
                    </button>
                  )}
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {secs.map((s) => (
                    <div key={s.id} className="rounded-xl border border-line bg-surface-2/40 px-3.5 py-2.5">
                      <p className="text-sm font-semibold text-foreground">Section {s.name}</p>
                      <p className="flex items-center gap-1 text-xs text-muted"><Users className="h-3 w-3" /> {s.students} students{s.teacher ? ` · ${s.teacher}` : ""}</p>
                    </div>
                  ))}
                  {secs.length === 0 && <p className="text-xs text-muted">No sections.</p>}
                </div>

                <div className="mt-4">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted"><BookOpen className="h-3.5 w-3.5" /> Subjects</p>
                  <div className="flex flex-wrap gap-1.5">
                    {subs.map((s) => (
                      <span key={s.id} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-foreground">
                        {s.name} <span className="text-muted">({s.code})</span>
                      </span>
                    ))}
                    {subs.length === 0 && <p className="text-xs text-muted">No subjects yet.</p>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <SubjectModal cls={subjFor} onClose={() => setSubjFor(null)} onCreated={() => { setSubjFor(null); router.refresh(); }} />
      <ClassModal open={classOpen} onClose={() => setClassOpen(false)} onCreated={() => { setClassOpen(false); router.refresh(); }} />
    </div>
  );
}

function SubjectModal({ cls, onClose, onCreated }: { cls: Cls | null; onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ name: "", code: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (!cls) return;
    setError(null); setSaving(true);
    const res = await fetch("/api/academics?action=subject", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ class_id: cls.id, name: form.name.trim(), code: form.code.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setError(data.error || "Could not add subject."); return; }
    toast("success", "Subject added");
    setForm({ name: "", code: "" }); onCreated();
  }

  return (
    <Modal open={!!cls} onClose={onClose} title={`Add subject — ${cls?.name ?? ""}`}>
      <form onSubmit={submit} className="space-y-4">
        <div><label className={labelCls} htmlFor="sn">Subject name *</label>
          <input id="sn" required minLength={2} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
        <div><label className={labelCls} htmlFor="sc">Code *</label>
          <input id="sc" required minLength={2} maxLength={10} value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} placeholder="e.g. MAT" className={`mt-1.5 ${inputCls}`} /></div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Add subject</button>
        </div>
      </form>
    </Modal>
  );
}

function ClassModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ name: "", level: "", sections: "A,B" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    const level = Number(form.level);
    if (!form.name.trim() || !level) { setError("Enter a class name and numeric level."); return; }
    setSaving(true);
    const res = await fetch("/api/academics?action=class", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name.trim(), level, sections: form.sections }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setError(data.error || "Could not create class."); return; }
    toast("success", "Class created");
    setForm({ name: "", level: "", sections: "A,B" }); onCreated();
  }

  return (
    <Modal open={open} onClose={onClose} title="New class">
      <form onSubmit={submit} className="space-y-4">
        <div><label className={labelCls} htmlFor="cn">Class name *</label>
          <input id="cn" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Grade 11" className={`mt-1.5 ${inputCls}`} /></div>
        <div><label className={labelCls} htmlFor="cl">Level (number) *</label>
          <input id="cl" type="number" min={1} max={14} required value={form.level} onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
        <div><label className={labelCls} htmlFor="cs">Sections (comma-separated)</label>
          <input id="cs" value={form.sections} onChange={(e) => setForm((f) => ({ ...f, sections: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Create class</button>
        </div>
      </form>
    </Modal>
  );
}