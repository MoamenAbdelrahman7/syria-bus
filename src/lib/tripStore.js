/* ── Trip Store v2 ─────────────────────────────────────────────
   Single source of truth for all trips on the platform.
   Key changed to sb_trips_v2 to wipe any stale legacy data.
   Admin creates / edits / deletes trips here.
   Home page reads directly from this store.
──────────────────────────────────────────────────────────────── */

const TRIPS_KEY       = 'sb_trips_v2';
const ADMIN_EMAIL     = 'admin@email.com';
const ADMIN_PASS      = 'pass1234';
const ADMIN_TOKEN_KEY = 'sb_admin_token';

export const CITIES = [
  'دمشق', 'حلب', 'حمص', 'حماة', 'اللاذقية',
  'طرطوس', 'درعا', 'السويداء', 'القامشلي', 'دير الزور',
];

export const COMPANIES = [
  'القدموس', 'الأهلية', 'السومرية', 'الحجاز', 'الوليد', 'النورس',
];

const COLORS = ['#1e3c72', '#27ae60', '#8e44ad', '#c0392b', '#d35400', '#16a085'];

/* ── Admin auth ─────────────────────────────── */

export function adminLogin(email, password) {
  if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
    localStorage.setItem(ADMIN_TOKEN_KEY, 'admin-' + Date.now());
    window.dispatchEvent(new Event('sb-admin-auth-change'));
    return { success: true };
  }
  return { success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
}

export function adminLogout() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  window.dispatchEvent(new Event('sb-admin-auth-change'));
}

export function isAdminLoggedIn() {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(ADMIN_TOKEN_KEY);
}

/* ── Storage helpers ────────────────────────── */

function load() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(TRIPS_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function save(trips) {
  localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
  window.dispatchEvent(new Event('sb-trips-changed'));
}

function calcDuration(departDate, departTime, arrivalDate, arrivalTime) {
  if (!departDate || !departTime || !arrivalDate || !arrivalTime) return '';
  const diff = new Date(`${arrivalDate}T${arrivalTime}`) - new Date(`${departDate}T${departTime}`);
  if (diff <= 0) return '';
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  return `${h}س ${String(m).padStart(2, '0')}د`;
}

/* ── Public read API ────────────────────────── */

/** All trips — used by home-page search */
export function getAllTrips() {
  return load();
}

/** Only trips marked as featured — used by home-page featured section */
export function getFeaturedTrips() {
  return load().filter((t) => t.featured);
}

/** All trips sorted newest-first — used by admin panel */
export function getAdminTrips() {
  return load().slice().sort((a, b) => b.id - a.id);
}

/* ── Admin CRUD ─────────────────────────────── */

export function addTrip({ company, from, to, price, seats, departDate, departTime, arrivalDate, arrivalTime, featured }) {
  const trips = load();
  const id = Date.now();
  const color = COLORS[trips.length % COLORS.length];
  const trip = {
    id,
    company,
    color,
    logo: '/images/company-placeholder.svg',
    from,
    to,
    price:      Number(price),
    seats:      Number(seats),
    departDate,
    departTime,
    arrivalDate: arrivalDate || departDate,
    arrivalTime: arrivalTime || '',
    duration:    calcDuration(departDate, departTime, arrivalDate || departDate, arrivalTime || departTime),
    featured:    Boolean(featured),
    status:     'SCHEDULED',
  };
  save([trip, ...trips]);
  return trip;
}

export function updateTrip(id, updates) {
  const trips = load();
  const idx = trips.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  const merged = {
    ...trips[idx],
    ...updates,
    price:  Number(updates.price  ?? trips[idx].price),
    seats:  Number(updates.seats  ?? trips[idx].seats),
    featured: Boolean(updates.featured ?? trips[idx].featured),
  };
  merged.duration = calcDuration(
    merged.departDate, merged.departTime,
    merged.arrivalDate, merged.arrivalTime,
  );
  trips[idx] = merged;
  save(trips);
  return merged;
}

export function deleteTrip(id) {
  save(load().filter((t) => t.id !== id));
}
