const ACTIVE_KEY = 'sb_active_user_key_v2';

const keyForUser = (user) => {
  const id = user?.id ?? user?.email;
  return id ? `sb_bookings_v2_${id}` : null;
};

/** Called by AuthContext after login/register to pin the current user key. */
export function setActiveUserKey(user) {
  if (typeof window === 'undefined') return;
  const key = keyForUser(user);
  if (key) localStorage.setItem(ACTIVE_KEY, key);
  else localStorage.removeItem(ACTIVE_KEY);
}

/** Called by AuthContext on logout. */
export function clearActiveUserKey() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACTIVE_KEY);
}

/**
 * Read booked trip IDs immediately from localStorage using the pinned user key.
 * Safe to call during initial render (no `user` object needed).
 */
export function getEagerBookedTripIds() {
  if (typeof window === 'undefined') return [];
  const key = localStorage.getItem(ACTIVE_KEY);
  if (!key) return [];
  try {
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : [];
    return (Array.isArray(data) ? data : [])
      .map((b) => Number(b.trip?.id ?? b.tripId))
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function getDemoBookings(user) {
  if (typeof window === 'undefined') return [];
  const key = keyForUser(user);
  if (!key) return [];

  try {
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function getDemoBookedTripIds(user) {
  const bookings = getDemoBookings(user);
  return bookings
    .map((b) => Number(b.trip?.id ?? b.tripId))
    .filter(Boolean);
}

export function addDemoBooking(user, trip, passengerName, passengerPhone) {
  if (typeof window === 'undefined') return null;
  const key = keyForUser(user);
  if (!key) return null;

  const existing = getDemoBookings(user);
  const booking = {
    id: `demo-${trip.id}-${Date.now()}`,
    status: 'PENDING',
    passengerName,
    passengerPhone,
    seatNumber: null,
    createdAt: new Date().toISOString(),
    tripId: Number(trip.id),
    trip: {
      id: Number(trip.id),
      company: { nameAr: trip.company, name: trip.company },
      originCity: { nameAr: trip.from },
      destinationCity: { nameAr: trip.to },
      departureTime: `${trip.departDate}T${trip.departTime}:00.000Z`,
      price: trip.price,
    },
  };

  localStorage.setItem(key, JSON.stringify([booking, ...existing]));
  return booking;
}

export function removeDemoBooking(user, bookingId) {
  if (typeof window === 'undefined') return;
  const key = keyForUser(user);
  if (!key) return;
  const existing = getDemoBookings(user);
  const next = existing.filter((b) => b.id !== bookingId);
  localStorage.setItem(key, JSON.stringify(next));
}
