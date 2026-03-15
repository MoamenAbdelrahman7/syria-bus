// Featured trips = special deals shown on the homepage permanently
export const FEATURED_TEST_TRIPS = [
  { id: 1001, company: 'القدموس',  color: '#1e3c72', logo: '/images/company-placeholder.svg', from: 'دمشق', to: 'حلب',       price: 25000, seats: 4,  departDate: '2026-03-20', departTime: '07:00', arrivalDate: '2026-03-20', arrivalTime: '12:30', duration: '5س 30د' },
  { id: 1002, company: 'الأهلية',  color: '#27ae60', logo: '/images/company-placeholder.svg', from: 'دمشق', to: 'اللاذقية', price: 20000, seats: 8,  departDate: '2026-03-20', departTime: '08:30', arrivalDate: '2026-03-20', arrivalTime: '13:00', duration: '4س 30د' },
  { id: 1003, company: 'السومرية', color: '#8e44ad', logo: '/images/company-placeholder.svg', from: 'حمص',  to: 'طرطوس',   price: 10000, seats: 12, departDate: '2026-03-21', departTime: '09:00', arrivalDate: '2026-03-21', arrivalTime: '11:30', duration: '2س 30د' },
  { id: 1004, company: 'الحجاز',   color: '#c0392b', logo: '/images/company-placeholder.svg', from: 'دمشق', to: 'درعا',     price: 15000, seats: 2,  departDate: '2026-03-21', departTime: '10:00', arrivalDate: '2026-03-21', arrivalTime: '12:00', duration: '2س 00د' },
  { id: 1005, company: 'الوليد',   color: '#d35400', logo: '/images/company-placeholder.svg', from: 'حلب',  to: 'اللاذقية', price: 30000, seats: 6, departDate: '2026-03-22', departTime: '06:00', arrivalDate: '2026-03-22', arrivalTime: '10:30', duration: '4س 30د' },
  { id: 1006, company: 'النورس',   color: '#16a085', logo: '/images/company-placeholder.svg', from: 'دمشق', to: 'حمص',      price: 12000, seats: 10, departDate: '2026-03-22', departTime: '14:00', arrivalDate: '2026-03-22', arrivalTime: '16:30', duration: '2س 30د' },
];

// All available trips = full pool used for search results
export const ALL_TEST_TRIPS = [
  ...FEATURED_TEST_TRIPS,
  { id: 2001, company: 'القدموس',  color: '#1e3c72', logo: '/images/company-placeholder.svg', from: 'دمشق', to: 'حلب',       price: 28000, seats: 10, departDate: '2026-03-20', departTime: '13:00', arrivalDate: '2026-03-20', arrivalTime: '18:30', duration: '5س 30د' },
  { id: 2002, company: 'النورس',   color: '#16a085', logo: '/images/company-placeholder.svg', from: 'دمشق', to: 'حلب',       price: 26000, seats: 6,  departDate: '2026-03-20', departTime: '20:00', arrivalDate: '2026-03-21', arrivalTime: '01:30', duration: '5س 30د' },
  { id: 2003, company: 'الأهلية',  color: '#27ae60', logo: '/images/company-placeholder.svg', from: 'حلب',  to: 'دمشق',      price: 27000, seats: 14, departDate: '2026-03-20', departTime: '06:00', arrivalDate: '2026-03-20', arrivalTime: '11:30', duration: '5س 30د' },
  { id: 2004, company: 'السومرية', color: '#8e44ad', logo: '/images/company-placeholder.svg', from: 'دمشق', to: 'اللاذقية', price: 22000, seats: 5,  departDate: '2026-03-21', departTime: '09:00', arrivalDate: '2026-03-21', arrivalTime: '13:30', duration: '4س 30د' },
  { id: 2005, company: 'الحجاز',   color: '#c0392b', logo: '/images/company-placeholder.svg', from: 'اللاذقية', to: 'دمشق', price: 21000, seats: 8,  departDate: '2026-03-21', departTime: '15:00', arrivalDate: '2026-03-21', arrivalTime: '19:30', duration: '4س 30د' },
  { id: 2006, company: 'الوليد',   color: '#d35400', logo: '/images/company-placeholder.svg', from: 'حمص',  to: 'حلب',       price: 18000, seats: 9,  departDate: '2026-03-21', departTime: '07:30', arrivalDate: '2026-03-21', arrivalTime: '11:00', duration: '3س 30د' },
  { id: 2007, company: 'القدموس',  color: '#1e3c72', logo: '/images/company-placeholder.svg', from: 'دمشق', to: 'حماة',     price: 14000, seats: 7,  departDate: '2026-03-22', departTime: '08:00', arrivalDate: '2026-03-22', arrivalTime: '11:30', duration: '3س 30د' },
  { id: 2008, company: 'الأهلية',  color: '#27ae60', logo: '/images/company-placeholder.svg', from: 'دمشق', to: 'طرطوس',   price: 19000, seats: 11, departDate: '2026-03-22', departTime: '10:00', arrivalDate: '2026-03-22', arrivalTime: '14:30', duration: '4س 30د' },
  { id: 2009, company: 'النورس',   color: '#16a085', logo: '/images/company-placeholder.svg', from: 'حمص',  to: 'دمشق',     price: 13000, seats: 3,  departDate: '2026-03-22', departTime: '16:00', arrivalDate: '2026-03-22', arrivalTime: '18:30', duration: '2س 30د' },
  { id: 2010, company: 'السومرية', color: '#8e44ad', logo: '/images/company-placeholder.svg', from: 'درعا', to: 'دمشق',     price: 16000, seats: 8,  departDate: '2026-03-22', departTime: '06:30', arrivalDate: '2026-03-22', arrivalTime: '08:30', duration: '2س 00د' },
  { id: 2011, company: 'الحجاز',   color: '#c0392b', logo: '/images/company-placeholder.svg', from: 'دمشق', to: 'القامشلي', price: 45000, seats: 5, departDate: '2026-03-23', departTime: '06:00', arrivalDate: '2026-03-23', arrivalTime: '15:00', duration: '9س 00د' },
  { id: 2012, company: 'الوليد',   color: '#d35400', logo: '/images/company-placeholder.svg', from: 'حلب',  to: 'طرطوس',   price: 20000, seats: 6,  departDate: '2026-03-23', departTime: '09:00', arrivalDate: '2026-03-23', arrivalTime: '13:30', duration: '4س 30د' },
];

export const BOOKED_TEST_TRIPS = [
  {
    id: 'demo-booking-1',
    status: 'CONFIRMED',
    passengerName: 'راكب تجريبي',
    seatNumber: 3,
    trip: {
      company: { nameAr: 'القدموس' },
      originCity: { nameAr: 'دمشق' },
      destinationCity: { nameAr: 'حلب' },
      departureTime: '2026-03-20T07:00:00.000Z',
      price: 25000,
    },
  },
  {
    id: 'demo-booking-2',
    status: 'PENDING',
    passengerName: 'راكب تجريبي',
    seatNumber: 7,
    trip: {
      company: { nameAr: 'الأهلية' },
      originCity: { nameAr: 'دمشق' },
      destinationCity: { nameAr: 'اللاذقية' },
      departureTime: '2026-03-20T08:30:00.000Z',
      price: 20000,
    },
  },
  {
    id: 'demo-booking-3',
    status: 'CONFIRMED',
    passengerName: 'راكب تجريبي',
    seatNumber: 2,
    trip: {
      company: { nameAr: 'النورس' },
      originCity: { nameAr: 'دمشق' },
      destinationCity: { nameAr: 'حمص' },
      departureTime: '2026-03-22T14:00:00.000Z',
      price: 12000,
    },
  },
];
