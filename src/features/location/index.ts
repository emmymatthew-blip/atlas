/** Client-safe surface. Server services: `@/features/location/services`. */
export { useLocation } from "./hooks/use-location";
export {
  useLocationSearch,
  useCurrentLocation,
  useNearbyLocations,
  useSavedLocations,
  useRecentLocations,
  useOfflineLocation,
  useLocationAnalytics,
} from "./hooks";
export { LocationPermissionPrompt } from "./components/location-permission-prompt";
export { LocationPicker } from "./components/location-picker";
export { haversineKm, resolveDiscoveryPoint } from "./utils/geo";
export type {
  AtlasGeoSelection,
  AtlasLocationValue,
  LocationSuggestion,
} from "./types/geo";
