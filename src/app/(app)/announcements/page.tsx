"use client";

import { useStore } from "@/lib/store";
import { AnnouncementsClient } from "./announcements-client";

export default function AnnouncementsPage() {
  const { user } = useStore();
  if (!user) return null;
  return <AnnouncementsClient role={user.role} />;
}
