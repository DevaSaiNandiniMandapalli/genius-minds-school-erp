"use client";

import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { AttendanceClient } from "./attendance-client";

export default function AttendancePage() {
  const { db } = useStore();
  if (!db) return null;
  const sections = db.sections
    .map((s) => ({ id: s.id, name: s.name, class_name: db.classes.find((c) => c.id === s.class_id)?.name ?? "" }))
    .sort((a, b) => (a.class_name < b.class_name ? -1 : 1));
  return (
    <div>
      <PageHeader title="Attendance" subtitle="Mark and review daily student attendance" />
      <AttendanceClient sections={sections} />
    </div>
  );
}
