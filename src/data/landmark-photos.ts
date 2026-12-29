/**
 * Photos of each state's landmark for the map, keyed by place id.
 *
 * Drop a photo in public/landmarks/<place-id>.jpg and add the line here, for
 * example: "uttar-pradesh": "/landmarks/uttar-pradesh.jpg".
 * A state without a photo keeps its drawn landmark on the map.
 */
export const LANDMARK_PHOTOS: Record<string, string> = {};

export function landmarkPhoto(placeId: string): string | null {
  return LANDMARK_PHOTOS[placeId] ?? null;
}
