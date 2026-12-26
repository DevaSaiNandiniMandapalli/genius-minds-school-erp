"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, Users, ChevronRight, UserPlus, Loader2 } from "lucide-react";
import { Avatar, Badge, EmptyState, btnPrimary, btnSecondary, inputCls, labelCls, statusTone } from "@/components/ui";
import { Modal } from "@/components/modal";
import { toast } from "@/components/toast";
import { useStore } from "@/lib/store";

interface Section { id: string; class_id: string; name: string; class_name: string }

export function StudentsClient({ sections, canAdmit }: { sections: Section[]; canAdmit: boolean }) {
  const { db } = useStore();
  const [q, setQ] = useState("");
  const [classId, setClassId] = useState("");
  const [status, setStatus] = useState("active");
  const [addOpen, setAddOpen] = useState(false);

  const students = useMemo(() => {
    if (!db) return null;
    const query = q.trim().toLowerCase();
    return db.students
      .filter((s) => (status === "all" ? true : s.status === status))
      .filter((s) => (classId ? s.class_id === classId : true))
      .filter((s) => !query || s.first_name.toLowerCase().includes(query) || s.last_name.toLowerCase().includes(query) || s.admission_no.toLowerCase().includes(query))
      .sort((a, b) => a.first_name.localeCompare(b.first_name))
      .slice(0, 300)
      .map((s) => {
        const cls = db.classes.find((c) => c.id === s.class_id);
        const sec = db.sections.find((x) => x.id === s.section_id);
        return { ...s, class_name: cls?.name ?? null, section_name: sec?.name ?? null };
      });
  }, [db, q, classId, status]);

  const classOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const s of sections) if (!seen.has(s.class_id)) seen.set(s.class_id, s.class_name);
    return [...seen.entries()].map(([id, name]) => ({ id, name }));
  }, [sections]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="card flex flex-wrap items-center gap-3 p-4 animate-fade-up">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or admission number…" aria-label="Search students" className={`${inputCls} pl-9`} />
        </div>
        <select value={classId} onChange={(e) => setClassId(e.target.value)} aria-label="Filter by class" className={`${inputCls} w-auto`}>
          <option value="">All classes</option>
          {classOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className={`${inputCls} w-auto`}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="all">All</option>
        </select>
        {canAdmit && (
          <button onClick={() => setAddOpen(true)} className={btnPrimary}><UserPlus className="h-4 w-4" /> Admit Student</button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden animate-fade-up">
        {students === null ? (
          <div className="space-y-3 p-5">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-12" />)}</div>
        ) : students.length === 0 ? (
          <EmptyState icon={Users} title="No students found" message={q || classId ? "Try adjusting your search or filters." : "No students have been admitted yet."}>
            {canAdmit && !q && !classId && <button onClick={() => setAddOpen(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Admit first student</button>}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Admission No</th>
                  <th className="px-5 py-3 font-semibold">Class</th>
                  <th className="px-5 py-3 font-semibold hidden md:table-cell">Gender</th>
                  <th className="px-5 py-3 font-semibold hidden lg:table-cell">Phone</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className="border-b border-line/60 transition-colors last:border-0 hover:bg-surface-2/60">
                    <td className="px-5 py-3">
                      <Link href={`/students/view?id=${s.id}`} className="flex items-center gap-3 font-medium text-foreground hover:text-brand">
                        <Avatar name={s.first_name + " " + s.last_name} id={s.id} size="sm" />
                        {s.first_name} {s.last_name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted">{s.admission_no}</td>
                    <td className="px-5 py-3">{s.class_name ? `${s.class_name}-${s.section_name}` : <span className="text-muted">Unassigned</span>}</td>
                    <td className="px-5 py-3 capitalize hidden md:table-cell text-muted">{s.gender ?? "—"}</td>
                    <td className="px-5 py-3 hidden lg:table-cell text-muted">{s.phone ?? "—"}</td>
                    <td className="px-5 py-3"><Badge tone={statusTone(s.status)}>{s.status}</Badge></td>
                    <td className="px-5 py-3 text-right">
                      <Link href={`/students/view?id=${s.id}`} aria-label={`View ${s.first_name}`} className="inline-flex rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-brand">
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {students && <div className="border-t border-line px-5 py-3 text-xs text-muted">{students.length} student{students.length === 1 ? "" : "s"}</div>}
      </div>

      <AddStudentModal open={addOpen} onClose={() => setAddOpen(false)} sections={sections} />
    </div>
  );
}

function AddStudentModal({ open, onClose, sections }: { open: boolean; onClose: () => void; sections: Section[] }) {
  const { addStudent } = useStore();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const classIds = [...new Map(sections.map((s) => [s.class_id, s.class_name])).entries()];
  const [form, setForm] = useState({ first_name: "", last_name: "", gender: "female", dob: "", class_id: "", section_id: "", phone: "", address: "" });

  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v, ...(k === "class_id" ? { section_id: "" } : {}) }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const res = addStudent(form);
    setSaving(false);
    if (!res.ok) { setError(res.error ?? "Could not admit student."); return; }
    toast("success", `Student admitted — ${res.admissionNo}`);
    setForm({ first_name: "", last_name: "", gender: "female", dob: "", class_id: "", section_id: "", phone: "", address: "" });
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Admit new student" wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={labelCls} htmlFor="fn">First name *</label><input id="fn" required value={form.first_name} onChange={(e) => set("first_name", e.target.value)} className={`mt-1.5 ${inputCls}`} /></div>
          <div><label className={labelCls} htmlFor="ln">Last name *</label><input id="ln" required value={form.last_name} onChange={(e) => set("last_name", e.target.value)} className={`mt-1.5 ${inputCls}`} /></div>
          <div>
            <label className={labelCls} htmlFor="g">Gender</label>
            <select id="g" value={form.gender} onChange={(e) => set("gender", e.target.value)} className={`mt-1.5 ${inputCls}`}>
              <option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
            </select>
          </div>
          <div><label className={labelCls} htmlFor="dob">Date of birth</label><input id="dob" type="date" value={form.dob} onChange={(e) => set("dob", e.target.value)} className={`mt-1.5 ${inputCls}`} /></div>
          <div>
            <label className={labelCls} htmlFor="cls">Class *</label>
            <select id="cls" required value={form.class_id} onChange={(e) => set("class_id", e.target.value)} className={`mt-1.5 ${inputCls}`}>
              <option value="">Select class…</option>
              {classIds.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="sec">Section *</label>
            <select id="sec" required value={form.section_id} onChange={(e) => set("section_id", e.target.value)} className={`mt-1.5 ${inputCls}`} disabled={!form.class_id}>
              <option value="">{form.class_id ? "Select section…" : "Pick a class first"}</option>
              {sections.filter((s) => s.class_id === form.class_id).map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
            </select>
          </div>
          <div><label className={labelCls} htmlFor="ph">Phone</label><input id="ph" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 …" className={`mt-1.5 ${inputCls}`} /></div>
        </div>
        <div><label className={labelCls} htmlFor="ad">Address</label><textarea id="ad" rows={2} value={form.address} onChange={(e) => set("address", e.target.value)} className={`mt-1.5 ${inputCls}`} /></div>

        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Admit student</button>
        </div>
      </form>
    </Modal>
  );
}
