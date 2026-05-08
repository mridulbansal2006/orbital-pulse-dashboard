export function formatCoordinate(value, axis) {
  if (!Number.isFinite(Number(value))) {
    return "Unavailable";
  }

  const numericValue = Number(value);
  const suffix =
    axis === "lat"
      ? numericValue >= 0
        ? "N"
        : "S"
      : numericValue >= 0
        ? "E"
        : "W";

  return `${Math.abs(numericValue).toFixed(2)}° ${suffix}`;
}

export function formatSpeed(speedKmh) {
  if (!Number.isFinite(Number(speedKmh))) {
    return "Calculating...";
  }

  return `${Math.round(Number(speedKmh)).toLocaleString()} km/h`;
}

export function formatTimestamp(value) {
  if (!value) {
    return "Unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatChartTime(unixSeconds) {
  if (!Number.isFinite(Number(unixSeconds))) {
    return "--:--";
  }

  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(Number(unixSeconds) * 1000));
}

export function formatArticleDate(value) {
  if (!value) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function titleCase(value) {
  return String(value)
    .split(" ")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}
