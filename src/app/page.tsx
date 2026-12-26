"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export default function RootPage() {
  const { ready, user } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (ready) router.replace(user ? "/dashboard" : "/login");
  }, [ready, user, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/genius-minds-logo.png" alt="Genius Minds" className="h-14 w-auto rounded-xl" />
      <span className="h-9 w-9 animate-spin rounded-full border-4 border-line border-t-brand" />
    </div>
  );
}
