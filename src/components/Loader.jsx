export default function Loader({
  label = "Loading dashboard data...",
  variant = "card",
}) {
  if (variant === "inline") {
    return (
      <div className="inline-flex items-center gap-3 text-sm text-slate-400">
        <span className="inline-flex h-3 w-3 rounded-full bg-aurora-500 shadow-[0_0_18px_rgba(71,168,255,0.85)]" />
        <span>{label}</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="h-4 w-40 animate-pulse rounded-full bg-white/10" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="rounded-3xl border border-white/10 bg-white/5 p-4"
          >
            <div className="h-3 w-16 animate-pulse rounded-full bg-white/10" />
            <div className="mt-3 h-8 w-24 animate-pulse rounded-full bg-white/10" />
            <div className="mt-2 h-3 w-20 animate-pulse rounded-full bg-white/10" />
          </div>
        ))}
      </div>
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
}
