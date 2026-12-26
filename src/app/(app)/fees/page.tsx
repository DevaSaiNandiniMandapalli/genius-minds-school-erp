"use client";

import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { FeesClient } from "./fees-client";

export default function FeesPage() {
  const { db } = useStore();
  if (!db) return null;

  const paidOf = (invoiceId: string) => db.payments.filter((p) => p.invoice_id === invoiceId).reduce((a, p) => a + p.amount, 0);
  const invoiced = db.fee_invoices.reduce((a, i) => a + i.amount, 0);
  const collected = db.payments.reduce((a, p) => a + p.amount, 0);
  const openInv = db.fee_invoices.filter((i) => i.status === "pending" || i.status === "overdue" || i.status === "partial");
  const overdue = openInv.reduce((a, i) => a + (i.amount - paidOf(i.id)), 0);
  const structures = db.fee_structures
    .map((f) => {
      const invoices = db.fee_invoices.filter((i) => i.title === f.name && db.students.find((s) => s.id === i.student_id)?.class_id === f.class_id);
      return {
        id: f.id, name: f.name, amount: f.amount,
        class_name: db.classes.find((c) => c.id === f.class_id)?.name ?? "",
        class_id: f.class_id,
        invoices: invoices.length,
        paid: invoices.filter((i) => i.status === "paid").length,
      };
    })
    .sort((a, b) => (a.class_name < b.class_name ? -1 : 1));

  return (
    <div>
      <PageHeader title="Fees & Finance" subtitle="Collections, pending dues and fee structures" />
      <FeesClient
        totals={{ invoiced, collected, overdue, pendingCount: openInv.length, overdueCount: db.fee_invoices.filter((i) => i.status === "overdue").length }}
        initialStructures={structures}
        classes={db.classes.slice().sort((a, b) => a.level - b.level).map((c) => ({ id: c.id, name: c.name }))}
      />
    </div>
  );
}
