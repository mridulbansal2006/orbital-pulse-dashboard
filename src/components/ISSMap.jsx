import { useEffect } from "react";
import { Icon } from "leaflet";
import {
  MapContainer,
  Marker,
  Popup,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import issMarker from "../assets/iss-marker.svg";
import ErrorState from "./ErrorState";
import Loader from "./Loader";
import {
  formatCoordinate,
  formatSpeed,
  formatTimestamp,
} from "../utils/formatters";

const issIcon = new Icon({
  iconUrl: issMarker,
  iconSize: [48, 48],
  iconAnchor: [24, 24],
  popupAnchor: [0, -22],
});

function MapFocus({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.flyTo(center, map.getZoom(), {
        duration: 1.2,
      });
    }
  }, [center, map]);

  return null;
}

export default function ISSMap({
  currentPosition,
  positions,
  loading,
  error,
  onRetry,
}) {
  if (loading && !currentPosition) {
    return (
      <section className="panel p-6">
        <Loader label="Rendering live map..." />
      </section>
    );
  }

  if (error && !currentPosition) {
    return (
      <section className="panel p-6">
        <ErrorState title="Map unavailable" message={error} onRetry={onRetry} />
      </section>
    );
  }

  const center = currentPosition
    ? [currentPosition.latitude, currentPosition.longitude]
    : [0, 0];
  const trajectory = positions.map((point) => [point.latitude, point.longitude]);

  return (
    <section className="panel p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">ISS Map</p>
          <h2 className="mt-2 text-2xl text-white">Interactive trajectory view</h2>
        </div>
        <span className="chip text-xs text-slate-200">
          Last {trajectory.length} captured positions
        </span>
      </div>

      {error ? (
        <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-100/85">
          {error}
        </div>
      ) : null}

      <div className="mt-6 overflow-hidden rounded-[28px] border border-white/10">
        <MapContainer
          center={center}
          zoom={3}
          scrollWheelZoom
          className="h-[420px] w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapFocus center={center} />
          {trajectory.length > 1 ? (
            <Polyline
              positions={trajectory}
              pathOptions={{
                color: "#47a8ff",
                weight: 3,
                opacity: 0.8,
              }}
            />
          ) : null}
          {currentPosition ? (
            <Marker position={center} icon={issIcon}>
              <Tooltip direction="top" offset={[0, -12]}>
                Live ISS position
              </Tooltip>
              <Popup>
                <div className="space-y-1 text-sm">
                  <p className="font-semibold">{currentPosition.locationName}</p>
                  <p>{formatCoordinate(currentPosition.latitude, "lat")}</p>
                  <p>{formatCoordinate(currentPosition.longitude, "lon")}</p>
                  <p>{formatSpeed(currentPosition.speedKmh)}</p>
                  <p>{formatTimestamp(currentPosition.timestamp * 1000)}</p>
                </div>
              </Popup>
            </Marker>
          ) : null}
        </MapContainer>
      </div>
    </section>
  );
}
