"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ClipboardCheck, IndianRupee, Award, Phone, MapPin, Cake, GraduationCap,
  CalendarDays, ArrowLeft, Hash, VenusAndMars, Users,
} from "lucide-react";
import { Avatar, Badge, EmptyState, StatCard, statusTone } from "@/components/ui";
import { useStore, classLabel } from "@/lib/store";
import { formatDate, formatMoney } from "@/lib/utils";

function Profile() {
  const { db } = useStore();
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const [tab, setTab] = useState<"attendance" | "results">("attendance");

  const data = useMemo(() => {
    if (!db) return null;
    const student = db.students.find((s) => s.id === id);
    if (!student) return { student: null };
    const attRows = db.student_attendance.filter((a) => a.student_id === id).sort((a, b) => (a.date < b.date ? 1 : -1));
    const present = attRows.filter((a) => a.status !== "absent").length;
    const invoices = db.fee_invoices.filter((i) => i.student_id === id);
    const paidOf = (iid: string) => db.payments.filter((p) => p.invoice_id === iid).reduce((a, p) => a + p.amount, 0);
    const due = invoices.filter((i) => i.status !== "paid").reduce((a, i) => a + (i.amount - paidOf(i.id)), 0);
    const marks = db.marks
      .filter((m) => m.student_id === id)
      .map((m) => {
        const exam = db.exams.find((e) => e.id === m.exam_id);
        const subject = db.subjects.find((s) => s.id === m.subject_id);
        return { subject: subject?.name ?? "", marks_obtained: m.marks_obtained, max_marks: m.max_marks, exam: exam?.name ?? "", date: exam?.start_date ?? "" };
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
    const graded = marks.filter((m) => m.marks_obtained !== null);
    const avg = graded.length ? Math.round(graded.reduce((a, m) => a + ((m.marks_obtained ?? 0) / m.max_marks) * 100, 0) / graded.length) : null;
    return {
      student,
      att: { total: attRows.length, present, pct: attRows.length ? Math.round((present / attRows.length) * 100) : 0 },
      recent: attRows.slice(0, 10),
      invoices: invoices.map((i) => ({ ...i, paid: paidOf(i.id) })).sort((a, b) => (a.due_date < b.due_date ? 1 : -1)),
      due,
      marks, avg,
    };
  }, [db, id]);

  if (!db || !data) return <div className="skeleton h-40" />;
  if (!data.student) {
    return <div className="card"><EmptyState icon={Users} title="Student not found" message="This student record does not exist." /></div>;
  }

  const s = data.student;
  const name = `${s.first_name} ${s.last_name}`;

  return (
    <div>
      <Link href="/students" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-brand">
        <ArrowLeft className="h-4 w-4" /> Back to students
      </Link>

      {/* Identity card */}
      <div className="card mb-6 flex flex-wrap items-center gap-5 p-6 animate-fade-up">
        <Avatar name={name} id={s.id} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-xl font-bold text-foreground">{name}</h1>
            <Badge tone={statusTone(s.status)}>{s.status}</Badge>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Hash className="h-3.5 w-3.5" /> {s.admission_no}
            {s.class_id && <> · {classLabel(db, s.class_id, s.section_id)}</>}
            {s.joined_on && <> · joined {formatDate(s.joined_on)}</>}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Attendance" value={`${data.att.pct}%`} sub={`${data.att.present} of ${data.att.total} days`} icon={ClipboardCheck} tone={data.att.pct >= 85 ? "success" : data.att.pct >= 70 ? "warning" : "danger"} />
        <StatCard label="Fees Due" value={formatMoney(data.due)} sub={data.due > 0 ? "Payment pending" : "All clear"} icon={IndianRupee} tone={data.due > 0 ? "danger" : "success"} />
        <StatCard label="Exam Average" value={data.avg !== null ? `${data.avg}%` : "—"} sub={data.marks.length ? `${data.marks.length} subject entries` : "No results yet"} icon={Award} tone="info" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Personal details */}
        <div className="card p-5 animate-fade-up">
          <h2 className="mb-4 font-display text-sm font-bold text-foreground">Personal details</h2>
          <dl className="space-y-3 text-sm">
            {[
              { icon: VenusAndMars, label: "Gender", value: s.gender ? s.gender[0].toUpperCase() + s.gender.slice(1) : "—" },
              { icon: Cake, label: "Date of birth", value: formatDate(s.dob) },
              { icon: GraduationCap, label: "Class", value: classLabel(db, s.class_id, s.section_id) },
              { icon: Phone, label: "Phone", value: s.phone ?? "—" },
              { icon: MapPin, label: "Address", value: s.address ?? "—" },
              { icon: CalendarDays, label: "Joined on", value: formatDate(s.joined_on) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-2 text-muted"><Icon className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="truncate font-medium text-foreground">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-4">
          {/* Recent attendance */}
          <div className="card p-5 animate-fade-up">
            <h2 className="mb-4 font-display text-sm font-bold text-foreground">Recent attendance</h2>
            {data.recent.length === 0 ? (
              <p className="text-sm text-muted">No attendance recorded.</p>
            ) : (
              <ul className="space-y-2">
                {data.recent.map((a) => (
                  <li key={a.id} className="flex items-center justify-between rounded-xl bg-surface-2/50 px-3.5 py-2">
                    <span className="flex items-center gap-2 text-sm text-foreground"><CalendarDays className="h-3.5 w-3.5 text-muted" /> {formatDate(a.date)}</span>
                    <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Results */}
          <div className="card p-5 animate-fade-up">
            <h2 className="mb-4 font-display text-sm font-bold text-foreground">Examination results</h2>
            {data.marks.length === 0 ? (
              <p className="text-sm text-muted">No results published yet.</p>
            ) : (
              <ul className="space-y-2">
                {data.marks.map((m, i) => {
                  const pct = m.marks_obtained === null ? null : Math.round((m.marks_obtained / m.max_marks) * 100);
                  return (
                    <li key={i} className="flex items-center gap-3">
                      <span className="w-28 truncate text-sm font-medium text-foreground">{m.subject}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                        <div className="h-full rounded-full bg-gradient-brand" style={{ width: `${pct ?? 0}%` }} />
                      </div>
                      <span className="w-16 text-right text-sm font-semibold text-foreground">{m.marks_obtained ?? "—"}/{m.max_marks}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Fees */}
        <div className="card p-5 lg:col-span-2 animate-fade-up">
          <h2 className="mb-4 font-display text-sm font-bold text-foreground">Fee record</h2>
          {data.invoices.length === 0 ? (
            <p className="text-sm text-muted">No invoices raised.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                    <th className="pb-2.5 font-semibold">Invoice</th>
                    <th className="pb-2.5 font-semibold">Amount</th>
                    <th className="pb-2.5 font-semibold">Paid</th>
                    <th className="pb-2.5 font-semibold">Due date</th>
                    <th className="pb-2.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.invoices.map((inv) => (
                    <tr key={inv.id} className="border-b border-line/60 last:border-0">
                      <td className="py-2.5 font-medium text-foreground">{inv.title}</td>
                      <td className="py-2.5">{formatMoney(inv.amount)}</td>
                      <td className="py-2.5 text-muted">{formatMoney(inv.paid)}</td>
                      <td className="py-2.5 text-muted">{formatDate(inv.due_date)}</td>
                      <td className="py-2.5"><Badge tone={statusTone(inv.status)}>{inv.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
  return (
    <Suspense fallback={<div className="skeleton h-40" />}>
      <Profile />
    </Suspense>
  );
}
