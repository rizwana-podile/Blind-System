(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SightGuideRouteEstimator = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const EARTH_RADIUS_M = 6371000;
  const WALKING_SPEED_MPS = 1.35;
  const CARDINALS = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];

  function assertCoords(lat, lon) {
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      throw new Error('Latitude must be a finite number between -90 and 90');
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      throw new Error('Longitude must be a finite number between -180 and 180');
    }
  }

  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    assertCoords(lat1, lon1);
    assertCoords(lat2, lon2);

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(EARTH_RADIUS_M * c);
  }

  function bearingDegrees(lat1, lon1, lat2, lon2) {
    assertCoords(lat1, lon1);
    assertCoords(lat2, lon2);

    const phi1 = toRad(lat1);
    const phi2 = toRad(lat2);
    const dLon = toRad(lon2 - lon1);
    const y = Math.sin(dLon) * Math.cos(phi2);
    const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
    const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
    return Math.round(deg);
  }

  function compassDirection(degrees) {
    const norm = ((Number(degrees) % 360) + 360) % 360;
    const idx = Math.round(norm / 45) % 8;
    return CARDINALS[idx];
  }

  function formatSpokenGuidance(lat1, lon1, lat2, lon2, destinationName = 'destination') {
    const distanceMeters = haversineMeters(lat1, lon1, lat2, lon2);
    const bearing = bearingDegrees(lat1, lon1, lat2, lon2);
    const direction = compassDirection(bearing);
    const minutes = Math.max(1, Math.round(distanceMeters / (WALKING_SPEED_MPS * 60)));
    const label = typeof destinationName === 'string' && destinationName.trim() ? destinationName.trim() : 'destination';

    return {
      distanceMeters,
      bearingDegrees: bearing,
      direction,
      estimatedMinutes: minutes,
      spokenPrompt: `${label} is ${distanceMeters} meters ${direction}, approximately ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} walking.`
    };
  }

  return { haversineMeters, bearingDegrees, compassDirection, formatSpokenGuidance };
});
