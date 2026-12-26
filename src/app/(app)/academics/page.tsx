"use client";

import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { AcademicsClient } from "./academics-client";

export default function AcademicsPage() {
  const { db, user } = useStore();
  if (!db || !user) return null;
  return (
    <div>
      <PageHeader title="Classes & Subjects" subtitle="Academic structure for the current year" />
      <AcademicsClient
        classes={[...db.classes].sort((a, b) => a.level - b.level)}
        sections={db.sections.map((s) => ({ id: s.id, class_id: s.class_id, name: s.name, teacher: null, students: db.students.filter((x) => x.section_id === s.id && x.status === "active").length }))}
        subjects={db.subjects.map((s) => ({ id: s.id, class_id: s.class_id, name: s.name, code: s.code }))}
        canManage={user.role === "admin"}
      />
    </div>
  );
}
