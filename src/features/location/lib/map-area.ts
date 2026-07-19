/**
 * Future map-mode infrastructure — no UI yet.
 * Supports "Search this area" / "Use this area" with current map bounds.
 */

export type MapBounds = {
  north: number;
  south: number;
  east: number;
  west: number;
};

export type MapAreaCenter = {
  lat: number;
  lng: number;
};

export type SearchThisAreaRequest = {
  bounds: MapBounds;
  center?: MapAreaCenter | null;
  query?: string | null;
  zoom?: number | null;
};

export type UseThisAreaRequest = {
  bounds: MapBounds;
  center: MapAreaCenter;
  zoom?: number | null;
};

export function boundsCenter(bounds: MapBounds): MapAreaCenter {
  return {
    lat: (bounds.north + bounds.south) / 2,
    lng: (bounds.east + bounds.west) / 2,
  };
}

export function boundsContain(
  bounds: MapBounds,
  point: MapAreaCenter,
) {
  return (
    point.lat <= bounds.north &&
    point.lat >= bounds.south &&
    point.lng <= bounds.east &&
    point.lng >= bounds.west
  );
}

export function approxBoundsFromCenter(
  center: MapAreaCenter,
  radiusKm = 3,
): MapBounds {
  const latDelta = radiusKm / 111;
  const lngDelta =
    radiusKm / (111 * Math.max(Math.cos((center.lat * Math.PI) / 180), 0.2));
  return {
    north: center.lat + latDelta,
    south: center.lat - latDelta,
    east: center.lng + lngDelta,
    west: center.lng - lngDelta,
  };
}
