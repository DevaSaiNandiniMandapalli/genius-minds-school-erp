"use client";

import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { TimetableClient } from "./timetable-client";

export default function TimetablePage() {
  const { db, user } = useStore();
  if (!db || !user) return null;
  const sections = db.sections
    .map((s) => ({ id: s.id, name: s.name, class_name: db.classes.find((c) => c.id === s.class_id)?.name ?? "" }))
    .sort((a, b) => (a.class_name < b.class_name ? -1 : 1));
  const subjects = db.subjects.map((s) => ({ id: s.id, name: s.name, class_id: s.class_id }));
  const staff = db.staff.filter((s) => s.status === "active").map((s) => ({ id: s.id, name: s.first_name + " " + s.last_name }));
  return (
    <div>
      <PageHeader title="Timetable" subtitle="Weekly class schedule" />
      <TimetableClient sections={sections} subjects={subjects} staff={staff} canEdit={user.role === "admin"} />
    </div>
  );
}
