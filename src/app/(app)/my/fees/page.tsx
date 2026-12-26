"use client";

import { useMemo } from "react";
import { Receipt, Wallet, AlertTriangle, Users } from "lucide-react";
import { Avatar, Badge, EmptyState, StatCard, statusTone } from "@/components/ui";
import { useStore, getMyStudents } from "@/lib/store";
import { formatDate, formatMoney } from "@/lib/utils";

export default function MyFeesPage() {
  const { db, user } = useStore();
  const data = useMemo(() => {
    if (!db || !user) return null;
    const kids = getMyStudents(db, user);
    const invoices = db.fee_invoices
      .filter((i) => kids.some((k) => k.id === i.student_id))
      .map((i) => ({
        id: i.id, student_id: i.student_id, title: i.title, amount: i.amount, due_date: i.due_date, status: i.status,
        paid: db.payments.filter((p) => p.invoice_id === i.id).reduce((a, p) => a + p.amount, 0),
      }))
      .sort((a, b) => (a.due_date < b.due_date ? 1 : -1));
    const invoiced = invoices.reduce((a, i) => a + i.amount, 0);
    const paid = invoices.reduce((a, i) => a + i.paid, 0);
    const due = invoices.filter((i) => i.status !== "paid").reduce((a, i) => a + (i.amount - i.paid), 0);
    const overdue = invoices.filter((i) => i.status === "overdue").length;
    return { kids, invoices, invoiced, paid, due, overdue };
  }, [db, user]);

  if (!db || !user || !data) return <div className="skeleton h-40" />;

  if (data.kids.length === 0) {
    return (
      <div className="card">
        <EmptyState icon={Users} title="No student linked" message="Your account is not linked to a student record yet. Please contact the school office." />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total invoiced" value={formatMoney(data.invoiced)} sub={`${data.invoices.length} invoices`} icon={Receipt} tone="info" />
        <StatCard label="Paid so far" value={formatMoney(data.paid)} sub={data.invoiced ? `${Math.round((data.paid / data.invoiced) * 100)}% cleared` : "—"} icon={Wallet} tone="success" />
        <StatCard label="Outstanding" value={formatMoney(data.due)} sub={data.overdue ? `${data.overdue} overdue invoice${data.overdue === 1 ? "" : "s"}` : "Nothing overdue"} icon={AlertTriangle} tone={data.due > 0 ? "danger" : "success"} />
      </div>

      {data.invoices.length === 0 ? (
        <div className="card"><EmptyState icon={Receipt} title="No invoices" message="No fee invoices have been raised yet." /></div>
      ) : (
        <div className="card overflow-hidden animate-fade-up">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-5 py-3 font-semibold">Invoice</th>
                  <th className="px-5 py-3 font-semibold hidden md:table-cell">Student</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold hidden md:table-cell">Paid</th>
                  <th className="px-5 py-3 font-semibold hidden lg:table-cell">Due</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.invoices.map((inv) => {
                  const kid = data.kids.find((k) => k.id === inv.student_id);
                  return (
                    <tr key={inv.id} className="border-b border-line/60 last:border-0 hover:bg-surface-2/60">
                      <td className="px-5 py-3 font-medium text-foreground">{inv.title}</td>
                      <td className="px-5 py-3 hidden md:table-cell">
                        {kid && (
                          <span className="flex items-center gap-2">
                            <Avatar name={`${kid.first_name} ${kid.last_name}`} id={kid.id} size="sm" />
                            <span className="text-sm">{kid.first_name} {kid.last_name}</span>
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 font-semibold">{formatMoney(inv.amount)}</td>
                      <td className="px-5 py-3 text-muted hidden md:table-cell">{formatMoney(inv.paid)}</td>
                      <td className="px-5 py-3 text-muted hidden lg:table-cell">{formatDate(inv.due_date)}</td>
                      <td className="px-5 py-3"><Badge tone={statusTone(inv.status)}>{inv.status}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-line px-5 py-3 text-xs text-muted">
            Payments are recorded by the school office. Contact admin@geniusminds.school for receipts.
          </div>
        </div>
      )}
    </div>
  );
}
