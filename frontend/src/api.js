export const API_URL =
  import.meta.env.VITE_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:8000`;

async function requestJson(url, options, errorMessage) {
  let res;
  try {
    res = await fetch(url, options);
  } catch (error) {
    throw new Error("Server connection failed");
  }
  if (!res.ok) {
    throw new Error(errorMessage);
  }
  return res.json();
}

export async function createVisitor(payload) {
  return requestJson(
    `${API_URL}/visitors`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Failed to create visitor"
  );
}

export async function fetchVisitors() {
  return requestJson(`${API_URL}/visitors`, undefined, "Failed to load visitors");
}

export async function fetchStands() {
  return requestJson(`${API_URL}/stands`, undefined, "Failed to load stands");
}

export async function fetchSlots(standId) {
  return requestJson(
    `${API_URL}/stands/${standId}/slots`,
    undefined,
    "Failed to load slots"
  );
}

export async function createBooking(payload) {
  return requestJson(
    `${API_URL}/bookings`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Failed to create booking"
  );
}

export async function fetchVisitorBookings(visitorId) {
  return requestJson(
    `${API_URL}/visitors/${visitorId}/bookings`,
    undefined,
    "Failed to load visitor bookings"
  );
}
