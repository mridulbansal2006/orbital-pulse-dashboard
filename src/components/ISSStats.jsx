import ErrorState from "./ErrorState";
import Loader from "./Loader";
import {
  formatCoordinate,
  formatSpeed,
  formatTimestamp,
} from "../utils/formatters";

function MetricCard({ label, value, hint }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-3 font-display text-2xl text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{hint}</p>
    </div>
  );
}

export default function ISSStats({
  currentPosition,
  locationName,
  trackedCount,
  peopleCount,
  lastUpdated,
  loading,
  refreshing,
  error,
  onRefresh,
}) {
  if (loading && !currentPosition) {
    return (
      <section className="panel p-6">
        <Loader label="Locking onto the ISS telemetry feed..." />
      </section>
    );
  }

  if (error && !currentPosition) {
    return (
      <section className="panel p-6">
        <ErrorState
          title="ISS feed unavailable"
          message={error}
          onRetry={() => onRefresh(true)}
        />
      </section>
    );
  }

  return (
    <section className="panel p-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="eyebrow">ISS Live Tracking</p>
          <h2 className="mt-2 text-3xl text-white">Realtime orbital snapshot</h2>
          <p className="mt-3 max-w-2xl text-sm text-slate-300">
            The station position refreshes every 15 seconds, with geocoding,
            speed calculations, and the active trajectory buffer kept in sync.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRefresh(true)}
          disabled={refreshing}
          className="surface-button-primary whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-70"
        >
          {refreshing ? "Refreshing..." : "Manual refresh"}
        </button>
      </div>

      {error ? (
        <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-100/85">
          {error}
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <MetricCard
          label="Latitude"
          value={formatCoordinate(currentPosition?.latitude, "lat")}
          hint="Current orbital track"
        />
        <MetricCard
          label="Longitude"
          value={formatCoordinate(currentPosition?.longitude, "lon")}
          hint="Current orbital track"
        />
        <MetricCard
          label="Speed"
          value={formatSpeed(currentPosition?.speedKmh)}
          hint="Haversine estimate"
        />
        <MetricCard
          label="Location"
          value={locationName || "Unavailable"}
          hint="Reverse geocoded"
        />
        <MetricCard
          label="Tracked positions"
          value={trackedCount}
          hint="Session history"
        />
        <MetricCard
          label="People in space"
          value={peopleCount}
          hint={`Last update ${formatTimestamp(lastUpdated)}`}
        />
      </div>
    </section>
  );
}
