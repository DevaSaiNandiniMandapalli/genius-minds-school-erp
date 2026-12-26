"use client";

import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { SettingsClient } from "./settings-client";

export default function SettingsPage() {
  const { db } = useStore();
  if (!db) return null;
  return (
    <div>
      <PageHeader title="Settings" subtitle="School profile, users and application configuration" />
      <SettingsClient />
    </div>
  );
}
