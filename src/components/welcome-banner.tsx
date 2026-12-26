export function WelcomeBanner({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-strong via-brand to-accent px-6 py-6 text-white shadow-md shadow-brand/20 animate-fade-up sm:px-8">
      <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute right-28 -bottom-28 h-56 w-56 rounded-full bg-white/10" />
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
          <p className="mt-1 text-sm text-white/80">{subtitle}</p>
        </div>
        <div className="hidden text-right sm:block">
          <p className="text-sm font-bold tracking-wide">Learn • Lead • Succeed</p>
          <p className="mt-0.5 text-xs text-white/75">Together with Genius Minds</p>
        </div>
      </div>
    </div>
  );
}
