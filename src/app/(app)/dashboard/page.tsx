"use client";

import { useStore } from "@/lib/store";
import { AdminDashboard } from "./admin-dashboard";
import { PortalDashboard } from "./portal-dashboard";

export default function DashboardPage() {
  const { user } = useStore();
  if (!user) return null;
  if (user.role === "admin" || user.role === "teacher") return <AdminDashboard user={user} />;
  return <PortalDashboard user={user} />;
}
