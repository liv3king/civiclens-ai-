import { Complaint, ComplaintCategory } from '@/types';
import { APP_CONFIG } from '@/config/appConfig';

/**
 * Calculates Haversine distance in meters between two lat/lng coordinates
 */
export function getHaversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  distanceMeters: number;
  matchedComplaint: Complaint | null;
}

/**
 * Finds if there is an existing pending/active complaint in the same category within radius
 */
export function findNearbyDuplicate(
  lat: number,
  lng: number,
  category: ComplaintCategory,
  existingComplaints: Complaint[],
  radiusMeters: number = APP_CONFIG.duplicateRadiusMeters
): DuplicateCheckResult {
  // Only match against issues that are Pending or Active (not already Resolved)
  const activeSameCategory = existingComplaints.filter(
    (c) => c.category === category && c.status !== 'Resolved'
  );

  let closestComplaint: Complaint | null = null;
  let minDistance = Infinity;

  for (const complaint of activeSameCategory) {
    const dist = getHaversineDistanceMeters(
      lat,
      lng,
      complaint.location.lat,
      complaint.location.lng
    );

    if (dist <= radiusMeters && dist < minDistance) {
      minDistance = dist;
      closestComplaint = complaint;
    }
  }

  if (closestComplaint) {
    return {
      isDuplicate: true,
      distanceMeters: minDistance,
      matchedComplaint: closestComplaint,
    };
  }

  return {
    isDuplicate: false,
    distanceMeters: 0,
    matchedComplaint: null,
  };
}

/**
 * Formats coordinates into readable DMS or short decimal
 */
export function formatCoordinates(lat: number, lng: number): string {
  return `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;
}
