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
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-gradient-to-br from-brand-soft via-surface to-pink-50">
      <div className="flex items-center gap-3 animate-fade-up">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/genius-minds-mark.png" alt="Genius Minds" className="h-12 w-auto" />
        <span className="font-display text-2xl font-bold tracking-tight text-foreground">Genius Minds</span>
      </div>
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-line border-t-brand" />
    </div>
  );
}
