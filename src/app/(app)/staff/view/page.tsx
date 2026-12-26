"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Briefcase, Building2, GraduationCap, Phone, Mail, Hash, CalendarDays, Users } from "lucide-react";
import { Avatar, Badge, EmptyState, statusTone } from "@/components/ui";
import { useStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";

function Profile() {
  const { db } = useStore();
  const id = useSearchParams().get("id") ?? "";

  const data = useMemo(() => {
    if (!db) return null;
    const staff = db.staff.find((s) => s.id === id);
    if (!staff) return { staff: null };
    const history = db.staff_attendance.filter((a) => a.staff_id === id).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 10);
    const total = db.staff_attendance.filter((a) => a.staff_id === id).length;
    const present = db.staff_attendance.filter((a) => a.staff_id === id && a.status !== "absent").length;
    return { staff, history, pct: total ? Math.round((present / total) * 100) : null };
  }, [db, id]);

  if (!db || !data) return <div className="skeleton h-40" />;
  if (!data.staff) return <div className="card"><EmptyState icon={Users} title="Staff member not found" message="This record does not exist." /></div>;

  const s = data.staff;
  const name = `${s.first_name} ${s.last_name}`;

  return (
    <div>
      <Link href="/staff" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-brand">
        <ArrowLeft className="h-4 w-4" /> Back to staff
      </Link>

      <div className="card mb-6 flex flex-wrap items-center gap-5 p-6 animate-fade-up">
        <Avatar name={name} id={s.id} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-xl font-bold text-foreground">{name}</h1>
            <Badge tone={statusTone(s.status)}>{s.status}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted">{s.designation}{s.department ? ` · ${s.department}` : ""} · {s.employee_no}</p>
        </div>
        {data.pct !== null && (
          <div className="text-right">
            <p className="font-display text-3xl font-bold text-success">{data.pct}%</p>
            <p className="text-xs text-muted">attendance rate</p>
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5 animate-fade-up">
          <h2 className="mb-4 font-display text-sm font-bold text-foreground">Details</h2>
          <dl className="space-y-3 text-sm">
            {[
              { icon: Hash, label: "Employee number", value: s.employee_no },
              { icon: Briefcase, label: "Designation", value: s.designation },
              { icon: Building2, label: "Department", value: s.department ?? "—" },
              { icon: GraduationCap, label: "Qualification", value: s.qualification ?? "—" },
              { icon: Mail, label: "Email", value: db.users.find((u) => u.id === s.user_id)?.email ?? "—" },
              { icon: Phone, label: "Phone", value: s.phone ?? "—" },
              { icon: CalendarDays, label: "Joined on", value: formatDate(s.joined_on) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-2 text-muted"><Icon className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1"><dt className="text-xs text-muted">{label}</dt><dd className="truncate font-medium text-foreground">{value}</dd></div>
              </div>
            ))}
          </dl>
        </div>

        <div className="card p-5 animate-fade-up">
          <h2 className="mb-4 font-display text-sm font-bold text-foreground">Recent attendance</h2>
          {data.history.length === 0 ? (
            <p className="text-sm text-muted">No attendance recorded yet.</p>
          ) : (
            <ul className="space-y-2">
              {data.history.map((h) => (
                <li key={h.id} className="flex items-center justify-between rounded-xl bg-surface-2/50 px-3.5 py-2">
                  <span className="text-sm text-foreground">{formatDate(h.date)}</span>
                  <Badge tone={statusTone(h.status)}>{h.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function StaffProfilePage() {
  return (
    <Suspense fallback={<div className="skeleton h-40" />}>
      <Profile />
    </Suspense>
  );
}
