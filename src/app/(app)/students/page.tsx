"use client";

import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { StudentsClient } from "./students-client";

export default function StudentsPage() {
  const { db, user } = useStore();
  if (!db || !user) return null;
  const sections = db.sections
    .map((s) => ({ id: s.id, class_id: s.class_id, name: s.name, class_name: db.classes.find((c) => c.id === s.class_id)?.name ?? "" }))
    .sort((a, b) => (a.class_name < b.class_name ? -1 : 1));
  return (
    <div>
      <PageHeader title="Students" subtitle={`${sections.length} sections across all grades`} />
      <StudentsClient sections={sections} canAdmit={user.role === "admin"} />
    </div>
  );
}
