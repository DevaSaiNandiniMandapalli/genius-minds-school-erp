"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { IndianRupee, Wallet, AlertTriangle, Receipt, Plus, Loader2, FileStack, Search } from "lucide-react";
import { Badge, EmptyState, btnPrimary, btnSecondary, inputCls, labelCls, statusTone } from "@/components/ui";
import { Modal } from "@/components/modal";
import { toast } from "@/components/toast";
import { useStore, todayISO } from "@/lib/store";
import { formatDate, formatMoney } from "@/lib/utils";

interface Totals { invoiced: number; collected: number; overdue: number; pendingCount: number; overdueCount: number }
interface Structure { id: string; name: string; amount: number; class_name: string; class_id: string; invoices: number; paid: number }

export function FeesClient({ totals, initialStructures, classes }: { totals: Totals; initialStructures: Structure[]; classes: Array<{ id: string; name: string }> }) {
  const { db, recordPayment, addFeeStructure, generateInvoices } = useStore();
  const [status, setStatus] = useState("pending");
  const [q, setQ] = useState("");
  const [payFor, setPayFor] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [generating, setGenerating] = useState<string | null>(null);

  const invoices = useMemo(() => {
    if (!db) return null;
    const query = q.trim().toLowerCase();
    return db.fee_invoices
      .map((i) => {
        const s = db.students.find((x) => x.id === i.student_id);
        const cls = s ? db.classes.find((c) => c.id === s.class_id) : null;
        return {
          id: i.id, title: i.title, amount: i.amount, due_date: i.due_date, status: i.status,
          student_id: i.student_id,
          student_name: s ? `${s.first_name} ${s.last_name}` : "—",
          admission_no: s?.admission_no ?? "",
          class_name: cls?.name ?? null,
          paid: db.payments.filter((p) => p.invoice_id === i.id).reduce((a, p) => a + p.amount, 0),
        };
      })
      .filter((i) => (status === "all" ? true : i.status === status))
      .filter((i) => !query || i.student_name.toLowerCase().includes(query) || i.admission_no.toLowerCase().includes(query))
      .sort((a, b) => (a.due_date < b.due_date ? 1 : -1))
      .slice(0, 300);
  }, [db, status, q]);

  const payInvoice = invoices?.find((i) => i.id === payFor) ?? null;

  function generate(structure: Structure) {
    setGenerating(structure.id);
    const created = generateInvoices(structure.id);
    setGenerating(null);
    toast("success", created > 0 ? `${created} invoice${created === 1 ? "" : "s"} generated` : "All invoices already generated");
  }

  const collectionPct = totals.invoiced ? Math.round((totals.collected / totals.invoiced) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card p-5 animate-fade-up">
          <div className="flex items-start justify-between">
            <div><p className="text-sm text-muted">Total invoiced</p><p className="mt-2 font-display text-2xl font-bold">{formatMoney(totals.invoiced)}</p></div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-info/10 text-info"><Receipt className="h-5 w-5" /></span>
          </div>
        </div>
        <div className="card p-5 animate-fade-up">
          <div className="flex items-start justify-between">
            <div><p className="text-sm text-muted">Collected</p><p className="mt-2 font-display text-2xl font-bold text-success">{formatMoney(totals.collected)}</p>
              <div className="mt-2 h-1.5 w-28 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-success" style={{ width: `${collectionPct}%` }} /></div>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10 text-success"><Wallet className="h-5 w-5" /></span>
          </div>
        </div>
        <div className="card p-5 animate-fade-up">
          <div className="flex items-start justify-between">
            <div><p className="text-sm text-muted">Outstanding</p><p className="mt-2 font-display text-2xl font-bold text-warning">{formatMoney(totals.overdue)}</p>
              <p className="mt-1 text-xs text-muted">{totals.pendingCount} open invoices</p></div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/10 text-warning"><IndianRupee className="h-5 w-5" /></span>
          </div>
        </div>
        <div className="card p-5 animate-fade-up">
          <div className="flex items-start justify-between">
            <div><p className="text-sm text-muted">Overdue</p><p className="mt-2 font-display text-2xl font-bold text-danger">{totals.overdueCount}</p>
              <p className="mt-1 text-xs text-muted">invoices past due</p></div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger/10 text-danger"><AlertTriangle className="h-5 w-5" /></span>
          </div>
        </div>
      </div>

      {/* Invoices */}
      <div className="card overflow-hidden animate-fade-up">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <h2 className="flex-1 font-display text-sm font-bold">Invoices</h2>
          <div className="relative min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student…" aria-label="Search invoices" className={`${inputCls} pl-9`} />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter invoices" className={`${inputCls} w-auto`}>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
            <option value="partial">Partial</option>
            <option value="paid">Paid</option>
            <option value="all">All</option>
          </select>
        </div>
        {invoices === null ? (
          <div className="space-y-3 p-5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-12" />)}</div>
        ) : invoices.length === 0 ? (
          <EmptyState icon={Receipt} title="No invoices" message="No invoices match the current filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Invoice</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold hidden md:table-cell">Paid</th>
                  <th className="px-5 py-3 font-semibold hidden md:table-cell">Due</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-line/60 last:border-0 hover:bg-surface-2/60">
                    <td className="px-5 py-3">
                      <Link href={`/students/view?id=${inv.student_id}`} className="font-medium text-foreground hover:text-brand">{inv.student_name}</Link>
                      <p className="font-mono text-[11px] text-muted">{inv.admission_no}{inv.class_name ? ` · ${inv.class_name}` : ""}</p>
                    </td>
                    <td className="px-5 py-3">{inv.title}</td>
                    <td className="px-5 py-3 font-semibold">{formatMoney(inv.amount)}</td>
                    <td className="px-5 py-3 text-muted hidden md:table-cell">{formatMoney(inv.paid)}</td>
                    <td className="px-5 py-3 text-muted hidden md:table-cell">{formatDate(inv.due_date)}</td>
                    <td className="px-5 py-3"><Badge tone={statusTone(inv.status)}>{inv.status}</Badge></td>
                    <td className="px-5 py-3 text-right">
                      {inv.status !== "paid" && (
                        <button onClick={() => setPayFor(inv.id)} className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-brand transition-colors hover:border-brand/50">
                          Record payment
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Fee structures */}
      <div className="card p-5 animate-fade-up">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold">Fee structures</h2>
          <button onClick={() => setAddOpen(true)} className={btnSecondary}><Plus className="h-4 w-4" /> New fee</button>
        </div>
        {initialStructures.length === 0 ? (
          <p className="text-sm text-muted">No fee structures defined yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {initialStructures.map((f) => (
              <div key={f.id} className="rounded-xl border border-line bg-surface-2/40 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{f.name}</p>
                    <p className="text-xs text-muted">{f.class_name}</p>
                  </div>
                  <p className="font-display text-lg font-bold text-foreground">{formatMoney(f.amount)}</p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-xs text-muted">{f.paid}/{f.invoices} invoices paid</p>
                  <button onClick={() => generate(f)} disabled={generating === f.id}
                    className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:text-brand disabled:opacity-60">
                    {generating === f.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileStack className="h-3.5 w-3.5" />}
                    Generate invoices
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PaymentModal invoice={payInvoice} onClose={() => setPayFor(null)} onPay={recordPayment} />
      <AddFeeModal open={addOpen} onClose={() => setAddOpen(false)} classes={classes} onAdd={addFeeStructure} />
    </div>
  );
}

interface PayInv { id: string; title: string; amount: number; due_date: string; status: string; student_id: string; student_name: string; admission_no: string; class_name: string | null; paid: number }

function PaymentModal({ invoice, onClose, onPay }: { invoice: PayInv | null; onClose: () => void; onPay: (invoiceId: string, amount: number, method: string, paidOn: string) => { ok: boolean; error?: string; receiptNo?: string } }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("upi");
  const [paidOn, setPaidOn] = useState(todayISO());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastId, setLastId] = useState<string | null>(null);

  if (invoice && lastId !== invoice.id) {
    setLastId(invoice.id);
    setAmount(String(Math.round(invoice.amount - invoice.paid)));
    setMethod("upi"); setPaidOn(todayISO()); setError(null);
  }

  if (!invoice) return null;
  const pending = invoice.amount - invoice.paid;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!invoice) return;
    setError(null);
    const amt = Number(amount);
    if (!amt || amt <= 0) { setError("Enter a valid amount."); return; }
    setSaving(true);
    const res = onPay(invoice.id, amt, method, paidOn);
    setSaving(false);
    if (!res.ok) { setError(res.error ?? "Could not record payment."); return; }
    toast("success", `Payment recorded — receipt ${res.receiptNo}`);
    onClose();
  }

  return (
    <Modal open onClose={onClose} title="Record payment">
      <div className="mb-4 rounded-xl bg-surface-2/60 p-3.5 text-sm">
        <p className="font-semibold text-foreground">{invoice.student_name}</p>
        <p className="text-muted">{invoice.title} · {formatMoney(invoice.amount)} total · {formatMoney(pending)} pending</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="amt">Amount (₹) *</label>
            <input id="amt" type="number" min={1} max={Math.round(pending)} value={amount} onChange={(e) => setAmount(e.target.value)} required className={`mt-1.5 ${inputCls}`} />
          </div>
          <div>
            <label className={labelCls} htmlFor="mth">Method</label>
            <select id="mth" value={method} onChange={(e) => setMethod(e.target.value)} className={`mt-1.5 ${inputCls}`}>
              <option value="upi">UPI</option><option value="cash">Cash</option><option value="card">Card</option><option value="bank">Bank transfer</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls} htmlFor="pd">Payment date</label>
          <input id="pd" type="date" value={paidOn} max={todayISO()} onChange={(e) => setPaidOn(e.target.value)} className={`mt-1.5 ${inputCls}`} />
        </div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Record payment</button>
        </div>
      </form>
    </Modal>
  );
}

function AddFeeModal({ open, onClose, classes, onAdd }: { open: boolean; onClose: () => void; classes: Array<{ id: string; name: string }>; onAdd: (classId: string, name: string, amount: number) => { ok: boolean; error?: string } }) {
  const [form, setForm] = useState({ class_id: "", name: "", amount: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    const amt = Number(form.amount);
    if (!form.class_id || form.name.trim().length < 2 || !amt || amt <= 0) { setError("Please complete all fields correctly."); return; }
    setSaving(true);
    const res = onAdd(form.class_id, form.name, amt);
    setSaving(false);
    if (!res.ok) { setError(res.error ?? "Could not create fee."); return; }
    toast("success", "Fee structure created");
    setForm({ class_id: "", name: "", amount: "" });
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="New fee structure">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className={labelCls} htmlFor="fcls">Class *</label>
          <select id="fcls" value={form.class_id} onChange={(e) => setForm((f) => ({ ...f, class_id: e.target.value }))} required className={`mt-1.5 ${inputCls}`}>
            <option value="">Select class…</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div><label className={labelCls} htmlFor="fname">Fee name *</label><input id="fname" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Term 3 Tuition Fee" required className={`mt-1.5 ${inputCls}`} /></div>
        <div><label className={labelCls} htmlFor="famt">Amount (₹) *</label><input id="famt" type="number" min={1} value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} required className={`mt-1.5 ${inputCls}`} /></div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btnPrimary}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Create fee</button>
        </div>
      </form>
    </Modal>
  );
}
