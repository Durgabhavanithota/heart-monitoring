export type HeartTone = "normal" | "low" | "high" | "danger";

export interface HeartAnalysis {
  status: string;
  message: string;
  emergency: boolean;
  tone: HeartTone;
}

/** Classification rules for a manually entered BPM reading. */
export function analyzeBpm(bpm: number): HeartAnalysis {
  if (bpm < 40) {
    return {
      status: "Critically Low Heart Rate",
      message: "Medical emergency detected",
      emergency: true,
      tone: "danger",
    };
  }
  if (bpm < 60) {
    return {
      status: "Low Heart Rate",
      message: "Below the normal range - please rest and seek medical advice",
      emergency: false,
      tone: "low",
    };
  }
  if (bpm <= 100) {
    return {
      status: "Normal Heart Rate",
      message: "You are safe",
      emergency: false,
      tone: "normal",
    };
  }
  if (bpm <= 120) {
    return {
      status: "High Heart Rate",
      message: "Please take rest and stay calm",
      emergency: true,
      tone: "high",
    };
  }
  return {
    status: "Dangerous Heart Rate",
    message: "Medical emergency detected",
    emergency: true,
    tone: "danger",
  };
}

export function mapsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export interface LocationResult {
  latitude: number | null;
  longitude: number | null;
  locationUrl: string | null;
  error: string | null;
}

/** Ask the browser for a one-off position. Never tracks in the background. */
export function getCurrentLocation(timeout = 10000): Promise<LocationResult> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve({
        latitude: null,
        longitude: null,
        locationUrl: null,
        error: "Location is not supported on this device",
      });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        resolve({
          latitude,
          longitude,
          locationUrl: mapsUrl(latitude, longitude),
          error: null,
        });
      },
      (err) => {
        resolve({
          latitude: null,
          longitude: null,
          locationUrl: null,
          error: err.message || "Location could not be obtained",
        });
      },
      { enableHighAccuracy: true, timeout, maximumAge: 0 },
    );
  });
}
