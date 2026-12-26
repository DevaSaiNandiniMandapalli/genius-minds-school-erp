"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { MarksClient } from "./marks-client";

function MarksPageInner() {
  const { db, user } = useStore();
  const id = useSearchParams().get("id") ?? "";
  if (!db || !user) return <div className="skeleton h-40" />;
  const exam = db.exams.find((e) => e.id === id);
  if (!exam) {
    return <div className="card"><p className="py-10 text-center text-sm text-muted">Exam not found.</p></div>;
  }
  const sections = db.sections
    .filter((sec) => db.subjects.some((sub) => sub.class_id === sec.class_id))
    .map((sec) => ({ id: sec.id, name: sec.name, class_name: db.classes.find((c) => c.id === sec.class_id)?.name ?? "" }));
  return (
    <div>
      <PageHeader title={exam.name} subtitle={`${exam.term} · ${exam.start_date} to ${exam.end_date} · ${exam.status}`} />
      <MarksClient examId={exam.id} sections={sections} />
    </div>
  );
}

export default function MarksPage() {
  return (
    <Suspense fallback={<div className="skeleton h-40" />}>
      <MarksPageInner />
    </Suspense>
  );
}
