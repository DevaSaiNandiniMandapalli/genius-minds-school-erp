"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, LogIn, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useStore } from "@/lib/store";

const DEMO = [
  { label: "Admin", email: "admin@geniusminds.school", password: "Admin@123" },
  { label: "Teacher", email: "teacher@geniusminds.school", password: "Teacher@123" },
  { label: "Student", email: "student@geniusminds.school", password: "Student@123" },
  { label: "Parent", email: "parent@geniusminds.school", password: "Parent@123" },
];

function Form() {
  const { login, ready, user } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Already signed in → straight to the dashboard
  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error ?? "Invalid email or password.");
      setBusy(false);
      return;
    }
    const next = params.get("next");
    router.replace(next && next.startsWith("/") ? next : "/dashboard");
  }

  function quick(demo: (typeof DEMO)[number]) {
    setEmail(demo.email);
    setPassword(demo.password);
    setError(null);
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 flex items-center justify-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/genius-minds-logo.png" alt="Genius Minds" className="h-12 w-auto rounded-lg" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-line shadow-lg shadow-black/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/education-illustration.jpg"
          alt="Learning at Genius Minds"
          className="h-40 w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
        />
      </div>

      <h2 className="mt-8 font-display text-2xl font-bold text-foreground">Welcome back</h2>
      <p className="mt-1.5 text-sm text-muted">Sign in to your Genius Minds workspace</p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">Email</label>
          <input
            id="email" type="email" required autoComplete="email"
            value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="you@geniusminds.school"
            className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-foreground">Password</label>
          <div className="relative">
            <input
              id="password" type={showPw ? "text" : "password"} required autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 pr-11 text-sm text-foreground placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
            <button type="button" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground">
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand/25 transition-all hover:shadow-brand/40 disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Sign in
        </button>
      </form>

      <div className="mt-6 rounded-2xl border border-line bg-surface-2/50 p-4">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted">Demo accounts — one-click fill</p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO.map((d) => (
            <button key={d.label} type="button" onClick={() => quick(d)}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-left text-xs transition-colors hover:border-brand/50">
              <span className="block font-semibold text-foreground">{d.label}</span>
              <span className="block truncate text-muted">{d.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LoginForm() {
  return (
    <Suspense fallback={<div className="w-full max-w-md"><span className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-brand" /></div>}>
      <Form />
    </Suspense>
  );
}
