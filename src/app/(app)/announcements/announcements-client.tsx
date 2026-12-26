"use client";

import { useMemo, useState } from "react";
import { Megaphone, Plus, Loader2, Pin, PinOff, Trash2 } from "lucide-react";
import { Badge, EmptyState, btnPrimary, btnSecondary, inputCls, labelCls } from "@/components/ui";
import { Modal } from "@/components/modal";
import { toast } from "@/components/toast";
import { useStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import type { Role } from "@/lib/store";

const audienceLabel: Record<string, string> = { all: "Everyone", teachers: "Teachers", students: "Students", parents: "Parents" };

export function AnnouncementsClient({ role }: { role: Role }) {
  const { db, addAnnouncement, deleteAnnouncement, togglePinAnnouncement } = useStore();
  const [createOpen, setCreateOpen] = useState(false);
  const canManage = role === "admin";

  const audiences = role === "parent" ? ["all", "parents"] : role === "student" ? ["all", "students"] : role === "teacher" ? ["all", "teachers"] : ["all", "teachers", "students", "parents"];
  const items = useMemo(() => {
    if (!db) return null;
    return db.announcements
      .filter((a) => audiences.includes(a.audience))
      .sort((a, b) => b.pinned - a.pinned || (a.created_at < b.created_at ? 1 : -1))
      .slice(0, 50)
      .map((a) => ({ ...a, author: db.users.find((u) => u.id === a.author_id)?.name ?? null }));
  }, [db]);

  return (
    <div className="space-y-4">
      {items === null ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-24" />)}</div>
      ) : items.length === 0 ? (
        <div className="card">
          <EmptyState icon={Megaphone} title="No announcements" message={canManage ? "Publish your first announcement to keep everyone informed." : "There are no announcements for you yet."}>
            {canManage && <button onClick={() => setCreateOpen(true)} className={btnPrimary}><Plus className="h-4 w-4" /> New announcement</button>}
          </EmptyState>
        </div>
      ) : (
        <>
          {canManage && (
            <div className="flex justify-end animate-fade-up">
              <button onClick={() => setCreateOpen(true)} className={btnPrimary}><Plus className="h-4 w-4" /> New announcement</button>
            </div>
          )}
          <ul className="space-y-3">
            {items.map((a) => (
              <li key={a.id} className={`card p-5 animate-fade-up ${a.pinned ? "border-brand/40" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {a.pinned === 1 && <Pin className="h-3.5 w-3.5 shrink-0 text-brand" />}
                      <h3 className="font-display text-base font-bold text-foreground">{a.title}</h3>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">{a.author ?? "School office"} · {formatDate(a.created_at.slice(0, 10))}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="info">{audienceLabel[a.audience] ?? a.audience}</Badge>
                    {canManage && (
                      <>
                        <button onClick={() => togglePinAnnouncement(a.id)} aria-label={a.pinned ? "Unpin" : "Pin"} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-brand">
                          {a.pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                        </button>
                        <button onClick={() => { deleteAnnouncement(a.id); toast("success", "Announcement deleted"); }} aria-label="Delete" className="rounded-lg p-1.5 text-muted hover:bg-danger/10 hover:text-danger">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{a.body}</p>
              </li>
            ))}
          </ul>
        </>
      )}

      <CreateModal open={createOpen} onClose={() => setCreateOpen(false)} onAdd={addAnnouncement} />
    </div>
  );
}

function CreateModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (title: string, body: string, audience: string, pinned: boolean) => void }) {
  const [form, setForm] = useState({ title: "", body: "", audience: "all", pinned: false });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    if (form.title.trim().length < 3 || form.body.trim().length < 3) { setError("Title and message are required."); return; }
    setSaving(true);
    onAdd(form.title, form.body, form.audience, form.pinned);
    setSaving(false);
    toast("success", "Announcement published");
    setForm({ title: "", body: "", audience: "all", pinned: false });
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="New announcement" wide>
      <form onSubmit={submit} className="space-y-4">
        <div><label className={labelCls} htmlFor="at">Title *</label>
          <input id="at" required minLength={3} maxLength={150} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
        <div><label className={labelCls} htmlFor="ab">Message *</label>
          <textarea id="ab" required minLength={3} maxLength={2000} rows={5} value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} className={`mt-1.5 ${inputCls}`} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="aa">Audience</label>
            <select id="aa" value={form.audience} onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))} className={`mt-1.5 ${inputCls}`}>
              <option value="all">Everyone</option><option value="teachers">Teachers</option><option value="students">Students</option><option value="parents">Parents</option>
            </select>
          </div>
          <label className="flex items-end gap-2 pb-2.5 text-sm text-foreground">
            <input type="checkbox" checked={form.pinned} onChange={(e) => setForm((f) => ({ ...f, pinned: e.target.checked }))} className="h-4 w-4 rounded border-line accent-orange-500" />
            Pin to top
          </label>
        </div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Publish</button>
        </div>
      </form>
    </Modal>
  );
}
