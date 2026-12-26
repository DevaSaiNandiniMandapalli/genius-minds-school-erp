"use client";

import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { StaffClient } from "./staff-client";

export default function StaffPage() {
  const { db } = useStore();
  if (!db) return null;
  return (
    <div>
      <PageHeader title="Staff" subtitle="Teachers and administrative staff directory" />
      <StaffClient />
    </div>
  );
}
