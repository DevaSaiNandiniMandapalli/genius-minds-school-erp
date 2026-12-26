import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[1fr_1.15fr] xl:grid-cols-[0.95fr_1fr_1.1fr]">
      {/* Panel 1 — light brand */}
      <section className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-brand-soft via-surface to-pink-50 px-10">
        <div className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full bg-brand/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative text-center animate-fade-up">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/genius-minds-mark.png" alt="Genius Minds emblem" className="mx-auto h-24 w-auto" />
          <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-foreground">Genius Minds</h1>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted">Scripting Business Success</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-muted">
            {["Students", "Attendance", "Fees"].map((c) => (
              <span key={c} className="rounded-full bg-surface px-3 py-1.5 shadow-sm ring-1 ring-line">{c}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Panel 2 — dark visual */}
      <section className="relative hidden items-center justify-center overflow-hidden bg-[#0b0b10] xl:flex">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/25 blur-[120px]" />
        <div className="pointer-events-none absolute left-1/4 top-2/3 h-72 w-72 rounded-full bg-accent/20 blur-[100px]" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="relative text-center animate-fade-up">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/genius-minds-mark.png" alt="Genius Minds emblem" className="mx-auto h-28 w-auto drop-shadow-[0_0_45px_rgba(240,80,60,0.55)]" />
          <p className="mt-7 font-display text-3xl font-bold tracking-tight text-white">Genius Minds</p>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.35em] text-white/45">Scripting Business Success</p>
        </div>
      </section>

      {/* Panel 3 — form */}
      <section className="flex items-center justify-center bg-surface px-6 py-10 sm:px-10 lg:py-12">
        <LoginForm />
      </section>
    </main>
  );
}
