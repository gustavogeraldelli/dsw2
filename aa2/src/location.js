export const DEFAULT_LOCATION = { latitude: -22.015, longitude: -47.89 };

export function getLocation() {
  try {
    return JSON.parse(sessionStorage.getItem('bora-localizacao'));
  }
  catch {
    return null;
  }
}

export function locationWasRequested() {
  try {
    return sessionStorage.getItem('bora-localizacao-solicitada') === 'true';
  }
  catch {
    return false;
  }
}

export function distanceTo(place, coordinates) {
  const origin = coordinates || DEFAULT_LOCATION;
  const radians = Math.PI / 180;
  const latitudeDifference = (place.latitude - origin.latitude) * radians;
  const longitudeDifference = (place.longitude - origin.longitude) * radians;

  // fórmula de haversine para distância em linha reta, em quilômetros
  const a = Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(origin.latitude * radians) * Math.cos(place.latitude * radians) *
    Math.sin(longitudeDifference / 2) ** 2;

  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
}

export function formatDistance(distance) {
  if (distance < 1) {
    return `${Math.round(distance * 1000)} m`;
  }

  return `${distance.toFixed(1).replace('.', ',')} km`;
}
