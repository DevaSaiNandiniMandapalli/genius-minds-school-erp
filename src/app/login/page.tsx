import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="min-h-screen grid lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel */}
      <section className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0a0a10] p-12 text-white">
        {/* Campus hero */}
        <img
          src="/images/campus-hero.jpg"
          alt="Genius Minds Public School campus"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a10] via-[#0a0a10]/85 to-[#0a0a10]/55" />
        <div className="pointer-events-none absolute -top-40 -left-40 h-[480px] w-[480px] rounded-full opacity-30 blur-3xl bg-gradient-brand" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-[420px] w-[420px] translate-x-1/3 translate-y-1/3 rounded-full opacity-20 blur-3xl bg-gradient-brand" />

        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/genius-minds-logo.png" alt="Genius Minds" className="h-11 w-auto rounded-lg" />
        </div>

        <div className="relative max-w-md animate-fade-up">
          <h1 className="font-display text-4xl font-bold leading-tight">
            One platform for your <span className="text-gradient">entire school</span>.
          </h1>
          <p className="mt-4 text-white/70 leading-relaxed">
            Students, academics, attendance, fees and staff — beautifully managed in a single, secure workspace.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-white/80">
            {[
              "Role-based dashboards for admin, teachers, students and parents",
              "Live attendance, fees and examination analytics",
              "Works entirely in your browser — instant, private, secure",
            ].map((line) => (
              <li key={line} className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-brand" />
                {line}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/40">© 2026 Genius Minds · Scripting Business Success</p>
      </section>

      {/* Form panel */}
      <section className="flex items-center justify-center bg-background px-6 py-12">
        <LoginForm />
      </section>
    </main>
  );
}
