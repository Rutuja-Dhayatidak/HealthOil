type GeoSuccess = (position: { coords: { latitude: number; longitude: number } }) => void;
type GeoError = (error: { message: string }) => void;

export function getCurrentPositionSafe(
  onSuccess: GeoSuccess,
  onError: GeoError,
  options: Record<string, unknown> = { enableHighAccuracy: false, timeout: 15000, maximumAge: 10000 }
) {
  try {
    // Lazy-require so Expo Go does not crash at bundle/import time when the native module is absent
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('@react-native-community/geolocation');
    const Geolocation = mod?.default || mod;
    if (Geolocation && typeof Geolocation.getCurrentPosition === 'function') {
      Geolocation.getCurrentPosition(onSuccess, onError, options);
      return;
    }
  } catch {
    // Fall through to navigator.geolocation or friendly error
  }

  const navGeo = (globalThis as { navigator?: { geolocation?: { getCurrentPosition?: Function } } })?.navigator?.geolocation;
  if (navGeo && typeof navGeo.getCurrentPosition === 'function') {
    navGeo.getCurrentPosition(onSuccess, onError, options);
    return;
  }

  onError({
    message: 'GPS module is not available in Expo Go. Please enter or select your location manually.'
  });
}
