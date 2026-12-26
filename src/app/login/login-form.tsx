"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, LogIn, Eye, EyeOff, AlertCircle, Mail, Lock } from "lucide-react";
import { useStore } from "@/lib/store";

const DEMO = [
  { label: "Admin", email: "admin@geniusminds.school", password: "Admin@123" },
  { label: "Teacher", email: "teacher@geniusminds.school", password: "Teacher@123" },
  { label: "Student", email: "student@geniusminds.school", password: "Student@123" },
  { label: "Parent", email: "parent@geniusminds.school", password: "Parent@123" },
];

const inputIcon = "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted";
const inputBox =
  "w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-11 text-sm text-foreground placeholder:text-muted/70 shadow-[0_1px_2px_rgba(16,24,40,0.04)] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition-colors";

function Form() {
  const { login, ready, user } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Restore remembered email
  useEffect(() => {
    try {
      const saved = localStorage.getItem("gm-remember");
      if (saved) { setEmail(saved); setRemember(true); }
    } catch {}
  }, []);

  // Already signed in → straight to the dashboard
  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (remember) localStorage.setItem("gm-remember", email);
      else localStorage.removeItem("gm-remember");
    } catch {}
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
    <div className="w-full max-w-sm">
      {/* Compact lockup — mobile only (panels carry the brand on desktop) */}
      <div className="mb-8 flex items-center gap-2.5 lg:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/genius-minds-mark.png" alt="Genius Minds" className="h-9 w-auto" />
        <div>
          <p className="font-display text-base font-bold leading-tight tracking-tight text-foreground">Genius Minds</p>
          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">Scripting Business Success</p>
        </div>
      </div>

      <h2 className="font-display text-[26px] font-bold tracking-tight text-foreground">Welcome Back</h2>
      <p className="mt-1 text-sm text-muted">Sign in to continue</p>

      <form onSubmit={submit} className="mt-7 space-y-4">
        <div>
          <label htmlFor="email" className="sr-only">Email Address</label>
          <div className="relative">
            <Mail className={inputIcon} />
            <input
              id="email" type="email" required autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className={inputBox}
            />
          </div>
        </div>
        <div>
          <label htmlFor="password" className="sr-only">Password</label>
          <div className="relative">
            <Lock className={inputIcon} />
            <input
              id="password" type={showPw ? "text" : "password"} required autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className={inputBox}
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

        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-muted">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-line accent-orange-600" />
            Remember Me
          </label>
          <a href="mailto:admin@geniusminds.school?subject=Genius%20Minds%20ERP%20%E2%80%94%20Password%20Reset"
            className="text-xs font-semibold text-brand hover:underline">
            Forgot Password?
          </a>
        </div>

        <button type="submit" disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-strong disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Sign In
        </button>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs font-medium text-muted">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-surface-2/60 p-4">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted">Demo accounts — one-click fill</p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO.map((d) => (
            <button key={d.label} type="button" onClick={() => quick(d)}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-left text-xs shadow-sm transition-colors hover:border-brand/50">
              <span className="block font-semibold text-foreground">{d.label}</span>
              <span className="block truncate text-muted">{d.email}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        Accounts are created by the school office · <span className="font-medium text-foreground">admin@geniusminds.school</span>
      </p>
    </div>
  );
}

export function LoginForm() {
  return (
    <Suspense fallback={<div className="w-full max-w-sm"><span className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-brand" /></div>}>
      <Form />
    </Suspense>
  );
}
