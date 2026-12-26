import { LoginForm } from "./login-form";
import { Users, ClipboardCheck, IndianRupee } from "lucide-react";

export const metadata = { title: "Sign in" };

const FEATURES = [
  { icon: Users, title: "Students & Staff", desc: "One directory for the whole school" },
  { icon: ClipboardCheck, title: "Attendance & Exams", desc: "Tracked and analysed in real time" },
  { icon: IndianRupee, title: "Fees & Finance", desc: "Collections and dues at a glance" },
];

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col bg-surface lg:grid lg:grid-cols-2">
      {/* Brand panel */}
      <section className="relative flex flex-col overflow-hidden bg-gradient-to-br from-brand-soft via-surface to-pink-50 px-6 pb-10 pt-10 sm:px-10 lg:p-14">
        {/* Soft decorative glows */}
        <div className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-brand/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />

        {/* Brand lockup */}
        <div className="relative flex items-center gap-3 animate-fade-up">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/genius-minds-mark.png" alt="Genius Minds emblem" className="h-11 w-auto sm:h-12" />
          <div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-foreground sm:text-xl">Genius Minds</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted sm:text-[11px]">Scripting Business Success</p>
          </div>
        </div>

        {/* Headline */}
        <div className="relative mx-auto w-full max-w-md py-12 lg:flex-1 lg:py-16">
          <h1 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-[42px] animate-fade-up">
            One platform for your{" "}
            <span className="text-gradient">entire school</span>.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted sm:text-base animate-fade-up">
            Students, academics, attendance, fees and staff — beautifully managed in a single, secure workspace.
          </p>
        </div>

        {/* Feature rows */}
        <ul className="relative mx-auto grid w-full max-w-md gap-2.5 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <li key={title} className="card flex items-center gap-3 p-3.5 sm:flex-col sm:items-start sm:p-4 animate-fade-up">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand ring-1 ring-brand/15">
                <Icon className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight text-foreground">{title}</p>
                <p className="mt-0.5 text-xs leading-snug text-muted">{desc}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="relative mt-10 text-xs text-muted">© 2026 Genius Minds · Scripting Business Success</p>
      </section>

      {/* Form panel */}
      <section className="flex flex-1 items-center justify-center bg-surface px-6 py-10 sm:px-10 lg:py-12">
        <LoginForm />
      </section>
    </main>
  );
}
