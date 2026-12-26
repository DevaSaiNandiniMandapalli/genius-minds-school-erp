"use client";

import { useMemo, useState } from "react";
import { Building2, Users, Loader2, Ban, CheckCircle2, Plus, ShieldCheck, CalendarRange } from "lucide-react";
import { Badge, btnPrimary, btnSecondary, inputCls, labelCls, statusTone } from "@/components/ui";
import { Modal } from "@/components/modal";
import { toast } from "@/components/toast";
import { useStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import type { Role } from "@/lib/store";

export function SettingsClient() {
  const { db, saveSettings, addUser, toggleUser, resetDemoData } = useStore();
  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  const [saving, setSaving] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const settings = useMemo(() => {
    if (!db) return null;
    const map: Record<string, string> = {};
    for (const s of db.settings) map[s.key] = s.value;
    return { ...map, ...draft };
  }, [db, draft]);

  if (!db) return null;
  const years = db.academic_years;
  const users = [...db.users].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    saveSettings({
      school_name: settings.school_name ?? "", school_tagline: settings.school_tagline ?? "",
      school_address: settings.school_address ?? "", school_phone: settings.school_phone ?? "",
      school_email: settings.school_email ?? "", principal_name: settings.principal_name ?? "",
    });
    setDraft(null);
    setSaving(false);
    toast("success", "School profile saved");
  }

  async function toggle(u: { id: string; status: string }) {
    const res = toggleUser(u.id);
    if (!res.ok) { toast("error", res.error ?? "Could not update user."); return; }
    toast("success", u.status === "active" ? "User disabled" : "User enabled");
  }

  const fields: Array<{ key: string; label: string; type?: string }> = [
    { key: "school_name", label: "School name" },
    { key: "school_tagline", label: "Tagline" },
    { key: "principal_name", label: "Principal" },
    { key: "school_phone", label: "Phone" },
    { key: "school_email", label: "Email", type: "email" },
    { key: "school_address", label: "Address" },
  ];

  return (
    <div className="space-y-4">
      {/* School profile */}
      <form onSubmit={save} className="card p-5 animate-fade-up">
        <h2 className="mb-4 flex items-center gap-2 font-display text-sm font-bold text-foreground">
          <Building2 className="h-4 w-4 text-muted" /> School profile
        </h2>
        {!settings ? (
          <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-11" />)}</div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.key} className={f.key === "school_address" ? "sm:col-span-2" : ""}>
                  <label className={labelCls} htmlFor={f.key}>{f.label}</label>
                  <input
                    id={f.key} type={f.type ?? "text"} value={settings[f.key] ?? ""}
                    onChange={(e) => setDraft((s) => ({ ...(s ?? settings), [f.key]: e.target.value }))}
                    className={`mt-1.5 ${inputCls}`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-end">
              <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save changes</button>
            </div>
          </>
        )}
      </form>

      {/* Academic years */}
      <div className="card p-5 animate-fade-up">
        <h2 className="mb-4 flex items-center gap-2 font-display text-sm font-bold text-foreground">
          <CalendarRange className="h-4 w-4 text-muted" /> Academic years
        </h2>
        <div className="flex flex-wrap gap-2">
          {years.map((y) => (
            <div key={y.id} className={`rounded-xl border px-4 py-3 ${y.is_current ? "border-brand/50 bg-brand/5" : "border-line bg-surface-2/40"}`}>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-foreground">{y.name}</p>
                {y.is_current === 1 && <Badge tone="brand">Current</Badge>}
              </div>
              <p className="text-xs text-muted">{formatDate(y.start_date)} – {formatDate(y.end_date)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Users */}
      <div className="card overflow-hidden animate-fade-up">
        <div className="flex items-center justify-between border-b border-line p-4">
          <h2 className="flex items-center gap-2 font-display text-sm font-bold text-foreground">
            <Users className="h-4 w-4 text-muted" /> User accounts
          </h2>
          <button onClick={() => setAddOpen(true)} className={btnSecondary}><Plus className="h-4 w-4" /> Add user</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-5 py-3 font-semibold">User</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold hidden md:table-cell">Created</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-line/60 last:border-0">
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{u.name}</p>
                    <p className="text-xs text-muted">{u.email}</p>
                  </td>
                  <td className="px-5 py-3"><Badge tone="info">{u.role}</Badge></td>
                  <td className="px-5 py-3 text-muted hidden md:table-cell">{formatDate(u.created_at.slice(0, 10))}</td>
                  <td className="px-5 py-3"><Badge tone={statusTone(u.status)}>{u.status}</Badge></td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => toggle(u)} aria-label={u.status === "active" ? "Disable user" : "Enable user"}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-danger/50 hover:text-danger">
                      {u.status === "active" ? <Ban className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                      {u.status === "active" ? "Disable" : "Enable"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card flex items-start gap-3 p-5 animate-fade-up">
        <ShieldCheck className="mt-0.5 h-5 w-5 text-success" />
        <div className="flex-1 text-sm">
          <p className="font-semibold text-foreground">Demo data</p>
          <p className="text-muted">This app runs entirely in your browser. Your changes are saved locally on this device. Reset to restore the original demo data.</p>
          <button type="button" onClick={() => { resetDemoData(); toast("success", "Demo data restored"); }} className="mt-2 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-foreground hover:border-danger/50 hover:text-danger">
            Reset demo data
          </button>
        </div>
      </div>

      <AddUserModal open={addOpen} onClose={() => setAddOpen(false)} onAdd={addUser} />
    </div>
  );
}

function AddUserModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (name: string, email: string, password: string, role: Role) => { ok: boolean; error?: string } }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "teacher" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setSaving(true);
    const res = onAdd(form.name, form.email, form.password, form.role as Role);
    setSaving(false);
    if (!res.ok) { setError(res.error ?? "Could not create user."); return; }
    toast("success", "User account created");
    setForm({ name: "", email: "", password: "", role: "teacher" });
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Add user account">
      <form onSubmit={submit} className="space-y-4">
        <div><label className={labelCls} htmlFor="un">Name *</label><input id="un" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
        <div><label className={labelCls} htmlFor="ue">Email *</label><input id="ue" type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="ur">Role</label>
            <select id="ur" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} className={`mt-1.5 ${inputCls}`}>
              <option value="teacher">Teacher</option><option value="admin">Admin</option><option value="student">Student</option><option value="parent">Parent</option>
            </select></div>
          <div><label className={labelCls} htmlFor="up">Password *</label><input id="up" required minLength={8} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
        </div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Create user</button>
        </div>
      </form>
    </Modal>
  );
}
