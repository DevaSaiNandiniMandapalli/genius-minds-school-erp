import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="min-h-screen grid lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel */}
      <section className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#101828] p-12 text-white">
        {/* Campus hero */}
        <img
          src="/images/campus-hero.jpg"
          alt="Genius Minds Public School campus"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101828] via-[#101828]/80 to-[#101828]/40" />

        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/genius-minds-logo.png" alt="Genius Minds" className="h-11 w-auto rounded-lg shadow-lg" />
        </div>

        <div className="relative max-w-md animate-fade-up">
          <h1 className="font-display text-4xl font-bold leading-tight">
            One platform for your <span className="text-gradient">entire school</span>.
          </h1>
          <p className="mt-4 text-white/75 leading-relaxed">
            Students, academics, attendance, fees and staff — beautifully managed in a single, secure workspace.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-white/85">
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

        <p className="relative text-xs text-white/50">© 2026 Genius Minds · Scripting Business Success</p>
      </section>

      {/* Form panel */}
      <section className="flex items-center justify-center bg-surface px-6 py-12">
        <LoginForm />
      </section>
    </main>
  );
}
