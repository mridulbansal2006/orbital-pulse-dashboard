import { useEffect, useRef, useState } from "react";
import { fetchReadableLocation } from "../services/geoService";
import { fetchISSLocation, fetchPeopleInSpace } from "../services/issService";
import { getDistanceKm } from "../utils/haversine";

const FALLBACK_LOCATION = "Over ocean / remote region";
const PEOPLE_REFRESH_INTERVAL_MS = 5 * 60 * 1000;

const INITIAL_STATE = {
  currentPosition: null,
  positions: [],
  speedHistory: [],
  people: [],
  peopleCount: 0,
  locationName: FALLBACK_LOCATION,
  trackedCount: 0,
  lastUpdated: null,
  loading: true,
  refreshing: false,
  error: null,
  peopleError: null,
};

export function useISSData({ onNotify } = {}) {
  const [state, setState] = useState(INITIAL_STATE);
  const intervalRef = useRef(null);
  const inFlightRef = useRef(false);
  const lastPeopleFetchRef = useRef(0);
  const onNotifyRef = useRef(onNotify);

  useEffect(() => {
    onNotifyRef.current = onNotify;
  }, [onNotify]);

  async function refreshData(manual = false) {
    if (inFlightRef.current) {
      return;
    }

    inFlightRef.current = true;

    if (manual) {
      onNotifyRef.current?.({
        type: "info",
        title: "ISS refresh",
        message: "Fetching the latest orbital position.",
      });
    }

    setState((currentState) => ({
      ...currentState,
      loading: currentState.currentPosition === null,
      refreshing: currentState.currentPosition !== null || manual,
      error: null,
    }));

    try {
      const shouldFetchPeople =
        manual || Date.now() - lastPeopleFetchRef.current > PEOPLE_REFRESH_INTERVAL_MS;

      const [issResult, peopleResult] = await Promise.allSettled([
        fetchISSLocation(),
        shouldFetchPeople ? fetchPeopleInSpace() : Promise.resolve(null),
      ]);

      if (issResult.status === "rejected") {
        throw issResult.reason;
      }

      const issData = issResult.value;
      let locationName = FALLBACK_LOCATION;

      try {
        const geoResult = await fetchReadableLocation(
          issData.latitude,
          issData.longitude,
        );
        locationName = geoResult.locationName || FALLBACK_LOCATION;
      } catch {
        locationName = FALLBACK_LOCATION;
      }

      setState((currentState) => {
        const nextPoint = {
          latitude: Number(issData.latitude),
          longitude: Number(issData.longitude),
          timestamp: Number(issData.timestamp),
          locationName,
          speedKmh: null,
        };

        let speedPoint = null;

        if (currentState.currentPosition) {
          const elapsedHours =
            (nextPoint.timestamp - currentState.currentPosition.timestamp) / 3600;

          if (elapsedHours > 0) {
            const distanceKm = getDistanceKm(currentState.currentPosition, nextPoint);
            const speedKmh = Number((distanceKm / elapsedHours).toFixed(2));

            if (Number.isFinite(speedKmh)) {
              nextPoint.speedKmh = speedKmh;
              speedPoint = {
                timestamp: nextPoint.timestamp,
                speedKmh,
              };
            }
          }
        }

        const hasFreshPeople =
          peopleResult.status === "fulfilled" && peopleResult.value !== null;

        if (hasFreshPeople) {
          lastPeopleFetchRef.current = Date.now();
        }

        return {
          ...currentState,
          currentPosition: nextPoint,
          positions: [...currentState.positions, nextPoint].slice(-15),
          speedHistory: speedPoint
            ? [...currentState.speedHistory, speedPoint].slice(-30)
            : currentState.speedHistory,
          people:
            hasFreshPeople
              ? peopleResult.value.people
              : currentState.people,
          peopleCount:
            hasFreshPeople
              ? peopleResult.value.number
              : currentState.peopleCount,
          locationName,
          trackedCount: currentState.trackedCount + 1,
          lastUpdated: nextPoint.timestamp * 1000,
          loading: false,
          refreshing: false,
          error: null,
          peopleError:
            peopleResult.status === "rejected"
              ? "People in space data is temporarily unavailable."
              : null,
        };
      });

      if (manual) {
        onNotifyRef.current?.({
          type: "success",
          title: "ISS updated",
          message: `Latest position captured over ${locationName}.`,
        });
      }

      if (peopleResult.status === "rejected") {
        onNotifyRef.current?.({
          type: "warning",
          title: "Crew data delayed",
          message: "Showing the last known astronaut manifest until the feed recovers.",
        });
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to fetch ISS data.";

      setState((currentState) => ({
        ...currentState,
        loading: false,
        refreshing: false,
        error: message,
      }));

      onNotifyRef.current?.({
        type: "error",
        title: "ISS fetch failed",
        message,
      });
    } finally {
      inFlightRef.current = false;
    }
  }

  useEffect(() => {
    refreshData();
    intervalRef.current = window.setInterval(() => {
      refreshData();
    }, 15000);

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    ...state,
    refreshData,
  };
}
