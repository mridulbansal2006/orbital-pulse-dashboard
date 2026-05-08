import { requestJson } from "./request";

export function fetchISSLocation() {
  return requestJson("/api/iss-now");
}

export function fetchPeopleInSpace() {
  return requestJson("/api/astros");
}
