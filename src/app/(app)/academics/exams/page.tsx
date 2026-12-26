"use client";

import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { ExamsClient } from "./exams-client";

export default function ExamsPage() {
  const { user } = useStore();
  if (!user) return null;
  return (
    <div>
      <PageHeader title="Exams & Results" subtitle="Examination schedule and marks entry" />
      <ExamsClient canCreate={user.role === "admin"} />
    </div>
  );
}
