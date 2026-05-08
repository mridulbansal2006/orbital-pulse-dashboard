import { requestJson } from "./request";

export function fetchReadableLocation(latitude, longitude) {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
  });

  return requestJson(`/api/reverse-geocode?${params.toString()}`);
}
