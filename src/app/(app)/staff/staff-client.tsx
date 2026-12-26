"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Briefcase, Plus, Loader2, CheckCircle2, XCircle, Clock, ChevronRight } from "lucide-react";
import { Avatar, Badge, EmptyState, btnPrimary, btnSecondary, inputCls, labelCls, statusTone } from "@/components/ui";
import { Modal } from "@/components/modal";
import { toast } from "@/components/toast";
import { useStore, todayISO } from "@/lib/store";
import { cn } from "@/lib/utils";

type AttStatus = "present" | "absent" | "late";

export function StaffClient() {
  const { db, saveStaffAttendance, addStaff } = useStore();
  const [att, setAtt] = useState<Record<string, AttStatus>>({});
  const [attDate, setAttDate] = useState(todayISO());
  const [savingAtt, setSavingAtt] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const staff = useMemo(() => (db ? db.staff.filter((s) => s.status === "active").sort((a, b) => a.first_name.localeCompare(b.first_name)) : null), [db]);

  // Load saved attendance for the chosen date
  const saved = useMemo(() => {
    if (!db) return new Map<string, AttStatus>();
    const m = new Map<string, AttStatus>();
    for (const a of db.staff_attendance.filter((a) => a.date === attDate)) m.set(a.staff_id, a.status);
    return m;
  }, [db, attDate]);

  const current = (id: string): AttStatus | undefined => att[id] ?? saved.get(id);

  function saveAttendance() {
    if (!staff?.length) return;
    setSavingAtt(true);
    saveStaffAttendance(attDate, staff.map((s) => ({ staffId: s.id, status: current(s.id) ?? "present" })));
    setSavingAtt(false);
    toast("success", `Staff attendance saved for ${staff.length} staff`);
  }

  return (
    <div className="space-y-4">
      {/* Staff attendance strip */}
      <div className="card flex flex-wrap items-end gap-3 p-4 animate-fade-up">
        <div className="flex-1">
          <h2 className="font-display text-sm font-bold text-foreground">Staff attendance</h2>
          <p className="text-xs text-muted">Mark present, absent or late for the selected day</p>
        </div>
        <div>
          <label className="sr-only" htmlFor="sdate">Date</label>
          <input id="sdate" type="date" value={attDate} max={todayISO()} onChange={(e) => setAttDate(e.target.value)} className={inputCls} />
        </div>
        <button onClick={saveAttendance} disabled={savingAtt || !staff?.length} className={btnPrimary}>
          {savingAtt && <Loader2 className="h-4 w-4 animate-spin" />} Save attendance
        </button>
      </div>

      <div className="card overflow-hidden animate-fade-up">
        <div className="flex items-center justify-between border-b border-line p-4">
          <h2 className="font-display text-sm font-bold">Directory</h2>
          <button onClick={() => setAddOpen(true)} className={btnSecondary}><Plus className="h-4 w-4" /> Add staff</button>
        </div>
        {staff === null ? (
          <div className="space-y-3 p-5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-14" />)}</div>
        ) : staff.length === 0 ? (
          <EmptyState icon={Briefcase} title="No staff yet" message="Add your first staff member to get started." />
        ) : (
          <ul className="divide-y divide-line/60">
            {staff.map((s) => {
              const name = `${s.first_name} ${s.last_name}`;
              const cur = current(s.id);
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                  <Avatar name={name} id={s.id} size="sm" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/staff/view?id=${s.id}`} className="truncate text-sm font-semibold text-foreground hover:text-brand">{name}</Link>
                    <p className="truncate text-xs text-muted">{s.designation}{s.department ? ` · ${s.department}` : ""} · {s.employee_no}</p>
                  </div>
                  <span className="hidden text-xs text-muted md:inline">{db?.users.find((u) => u.id === s.user_id)?.email}</span>
                  {cur ? <Badge tone={statusTone(cur)}>{cur}</Badge> : <Badge tone="neutral">not marked</Badge>}
                  <div className="flex gap-1.5" role="radiogroup" aria-label={`Attendance for ${name}`}>
                    {([["present", CheckCircle2], ["late", Clock], ["absent", XCircle]] as const).map(([st, Icon]) => {
                      const active = cur === st;
                      const cls = st === "present" ? "border-success/40 bg-success/10 text-success" : st === "late" ? "border-warning/40 bg-warning/10 text-warning" : "border-danger/40 bg-danger/10 text-danger";
                      return (
                        <button key={st} type="button" role="radio" aria-checked={active} aria-label={st}
                          onClick={() => setAtt((prev) => ({ ...prev, [s.id]: st }))}
                          className={cn("rounded-xl border p-1.5 transition-all", active ? cls : "border-line text-muted hover:text-foreground")}>
                          <Icon className="h-3.5 w-3.5" />
                        </button>
                      );
                    })}
                  </div>
                  <Link href={`/staff/view?id=${s.id}`} aria-label={`View ${name}`} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-brand">
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <AddStaffModal open={addOpen} onClose={() => setAddOpen(false)} onAdd={addStaff} />
    </div>
  );
}

function AddStaffModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (i: { first_name: string; last_name: string; gender: string; designation: string; department: string; qualification: string; phone: string; email: string; password: string }) => { ok: boolean; error?: string; employeeNo?: string } }) {
  const empty = { first_name: "", last_name: "", gender: "female", designation: "", department: "", qualification: "", phone: "", email: "", password: "" };
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setSaving(true);
    const res = onAdd(form);
    setSaving(false);
    if (!res.ok) { setError(res.error ?? "Could not add staff member."); return; }
    toast("success", `Staff added — ${res.employeeNo}`);
    setForm(empty); onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Add staff member" wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={labelCls} htmlFor="sfn">First name *</label><input id="sfn" required value={form.first_name} onChange={set("first_name")} className={`mt-1.5 ${inputCls}`} /></div>
          <div><label className={labelCls} htmlFor="sln">Last name *</label><input id="sln" required value={form.last_name} onChange={set("last_name")} className={`mt-1.5 ${inputCls}`} /></div>
          <div>
            <label className={labelCls} htmlFor="sg">Gender</label>
            <select id="sg" value={form.gender} onChange={set("gender")} className={`mt-1.5 ${inputCls}`}><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></select>
          </div>
          <div><label className={labelCls} htmlFor="sdg">Designation *</label><input id="sdg" required value={form.designation} onChange={set("designation")} placeholder="e.g. Teacher" className={`mt-1.5 ${inputCls}`} /></div>
          <div><label className={labelCls} htmlFor="sdp">Department</label><input id="sdp" value={form.department} onChange={set("department")} placeholder="e.g. Science" className={`mt-1.5 ${inputCls}`} /></div>
          <div><label className={labelCls} htmlFor="sq">Qualification</label><input id="sq" value={form.qualification} onChange={set("qualification")} placeholder="e.g. M.Sc. Physics" className={`mt-1.5 ${inputCls}`} /></div>
          <div><label className={labelCls} htmlFor="sph">Phone</label><input id="sph" value={form.phone} onChange={set("phone")} className={`mt-1.5 ${inputCls}`} /></div>
          <div><label className={labelCls} htmlFor="se">Email (login) *</label><input id="se" type="email" required value={form.email} onChange={set("email")} className={`mt-1.5 ${inputCls}`} /></div>
          <div className="sm:col-span-2"><label className={labelCls} htmlFor="spw">Temporary password (min 8 chars) *</label><input id="spw" type="text" required minLength={8} value={form.password} onChange={set("password")} className={`mt-1.5 ${inputCls}`} /></div>
        </div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Add staff member</button>
        </div>
      </form>
    </Modal>
  );
}
