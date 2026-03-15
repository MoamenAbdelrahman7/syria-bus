const BASE_URL = 'http://localhost:5000/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      data?.error || data?.message || `خطأ في الخادم (${res.status})`;
    throw new Error(message);
  }

  return data;
}

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

/* ── Auth ───────────────────────────────────────── */

export async function apiRegister({ name, email, password, phone }) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, phone }),
  });
}

export async function apiLogin({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function apiGetProfile(token) {
  return request('/auth/profile', {
    headers: authHeaders(token),
  });
}

export async function apiUpdateProfile(token, data) {
  return request('/auth/profile', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
}

/* ── Bookings ───────────────────────────────────── */

export async function apiGetMyBookings(token) {
  return request('/bookings/my-bookings', {
    headers: authHeaders(token),
  });
}

export async function apiCreateBooking(token, payload) {
  return request('/bookings', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

/* ── Trips / Admin Panel ─────────────────────────── */

export async function apiGetCities() {
  return request('/cities');
}

export async function apiGetCompanyDrivers(token) {
  return request('/company/drivers', {
    headers: authHeaders(token),
  });
}

export async function apiGetCompanyTrips(token, { page = 1, limit = 20, status } = {}) {
  const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) qs.set('status', status);
  return request(`/trips/company/my-trips?${qs.toString()}`, {
    headers: authHeaders(token),
  });
}

export async function apiGetAdminTrips(token, { page = 1, limit = 20, status } = {}) {
  const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) qs.set('status', status);
  return request(`/admin/trips?${qs.toString()}`, {
    headers: authHeaders(token),
  });
}

export async function apiCreateTrip(token, payload) {
  return request('/trips', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateTrip(token, tripId, payload) {
  return request(`/trips/${tripId}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function apiDeleteTrip(token, tripId) {
  return request(`/trips/${tripId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}
