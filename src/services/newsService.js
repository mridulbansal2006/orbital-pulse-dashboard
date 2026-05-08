import { requestJson } from "./request";

export function fetchNewsByCategory(category) {
  const params = new URLSearchParams({
    category,
  });

  return requestJson(`/api/news?${params.toString()}`);
}
