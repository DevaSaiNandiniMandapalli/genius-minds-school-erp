import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

const FEATURES = [
  { title: "Students & Staff", desc: "One directory for everyone" },
  { title: "Attendance & Exams", desc: "Tracked in real time" },
  { title: "Fees & Finance", desc: "Collections at a glance" },
];

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel — light, logo + name only */}
      <section className="relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-brand-soft via-surface to-surface px-6 pb-10 pt-14 lg:pb-12 lg:pt-12">
        {/* Soft decorative glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-brand/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative flex flex-col items-center text-center animate-fade-up">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/genius-minds-logo.png" alt="Genius Minds" className="h-20 w-auto rounded-2xl shadow-md shadow-brand/10 lg:h-24" />
          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
            Genius <span className="text-gradient">Minds</span>
          </h1>
          <p className="mt-2 max-w-xs text-sm text-muted lg:max-w-sm lg:text-base">
            Complete School Management in One Powerful Platform
          </p>
        </div>

        {/* Feature highlights */}
        <ul className="relative mt-8 grid w-full max-w-md gap-3 sm:grid-cols-3 lg:mt-12">
          {FEATURES.map((f) => (
            <li key={f.title} className="card px-4 py-3.5 text-center animate-fade-up">
              <p className="text-sm font-semibold text-foreground">{f.title}</p>
              <p className="mt-0.5 text-xs text-muted">{f.desc}</p>
            </li>
          ))}
        </ul>

        <p className="relative mt-10 text-xs text-muted lg:mt-auto lg:pt-10">© 2026 Genius Minds · Scripting Business Success</p>
      </section>

      {/* Form panel */}
      <section className="flex flex-1 items-center justify-center bg-surface px-6 py-10 lg:py-12">
        <LoginForm />
      </section>
    </main>
  );
}
