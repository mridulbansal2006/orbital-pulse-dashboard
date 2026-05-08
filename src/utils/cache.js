export function readCache(key, maxAgeMs) {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const rawValue = window.localStorage.getItem(key);

    if (!rawValue) {
      return null;
    }

    const parsed = JSON.parse(rawValue);

    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    const timestamp = Number(parsed.timestamp);

    if (!Number.isFinite(timestamp) || Date.now() - timestamp > maxAgeMs) {
      return null;
    }

    return parsed.value ?? null;
  } catch {
    return null;
  }
}

export function writeCache(key, value) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      key,
      JSON.stringify({
        value,
        timestamp: Date.now(),
      }),
    );
  } catch {
    // Ignore storage quota or serialization failures.
  }
}

export function clearCache(key) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage failures.
  }
}
