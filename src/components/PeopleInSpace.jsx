import ErrorState from "./ErrorState";
import Loader from "./Loader";

function getInitials(name) {
  return String(name || "NA")
    .split(" ")
    .map((segment) => segment.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function PeopleInSpace({ people, peopleCount, loading, error }) {
  if (loading && !people.length) {
    return (
      <section className="panel p-6">
        <Loader label="Loading crew manifest..." />
      </section>
    );
  }

  if (error && !people.length) {
    return (
      <section className="panel p-6">
        <ErrorState
          compact
          title="Crew manifest unavailable"
          message={error}
        />
      </section>
    );
  }

  return (
    <section className="panel p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">People In Space</p>
          <h2 className="mt-2 text-2xl text-white">Current crew manifest</h2>
        </div>
        <span className="chip text-slate-200">{peopleCount} total</span>
      </div>

      {error ? (
        <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100/85">
          {error}
        </div>
      ) : null}

      <div className="mt-6 space-y-3">
        {people.map((person) => (
          <div
            key={`${person.name}-${person.craft}`}
            className="flex items-center gap-4 rounded-[24px] border border-white/10 bg-white/5 p-4"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-aurora-500/15 font-display text-sm text-white">
              {getInitials(person.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium text-white">{person.name}</p>
              <p className="text-sm text-slate-400">{person.craft || "Unknown craft"}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
