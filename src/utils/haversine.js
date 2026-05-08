const EARTH_RADIUS_KM = 6371;

function toRadians(value) {
  return (value * Math.PI) / 180;
}

export function getDistanceKm(startPoint, endPoint) {
  if (!startPoint || !endPoint) {
    return 0;
  }

  const latitudeDelta = toRadians(endPoint.latitude - startPoint.latitude);
  const longitudeDelta = toRadians(endPoint.longitude - startPoint.longitude);
  const startLatitude = toRadians(startPoint.latitude);
  const endLatitude = toRadians(endPoint.latitude);

  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(startLatitude) *
      Math.cos(endLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;

  const angularDistance =
    2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));

  return EARTH_RADIUS_KM * angularDistance;
}
