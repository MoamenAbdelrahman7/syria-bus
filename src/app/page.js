'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import styles from "./page.module.css";
import { FaMapMarkerAlt, FaCalendarAlt, FaUsers, FaExchangeAlt, FaArrowLeft, FaChair, FaClock, FaTimes, FaTicketAlt, FaBus, FaSearch, FaCheckCircle, FaShieldAlt, FaHeadset, FaWifi, FaStar, FaRoute, FaMobileAlt } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import { getAllTrips, getFeaturedTrips } from '@/lib/tripStore';
// getAllTrips / getFeaturedTrips read from sb_trips_v2 — the admin-managed store
import { addDemoBooking, getDemoBookedTripIds, getEagerBookedTripIds } from '@/lib/demoBookings';

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    departure: '',
    destination: '',
    date: '',
    passengers: 1
  });

  const cities = [
    'دمشق',
    'حلب',
    'حمص',
    'حماة',
    'اللاذقية',
    'طرطوس',
    'درعا',
    'السويداء',
    'القامشلي',
    'دير الزور'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const incrementPassengers = () => {
    if (formData.passengers < 10) {
      setFormData(prev => ({
        ...prev,
        passengers: prev.passengers + 1
      }));
    }
  };

  const decrementPassengers = () => {
    if (formData.passengers > 1) {
      setFormData(prev => ({
        ...prev,
        passengers: prev.passengers - 1
      }));
    }
  };

  const swapCities = () => {
    setFormData(prev => ({
      ...prev,
      departure: prev.destination,
      destination: prev.departure
    }));
  };

  const [selectedTrip, setSelectedTrip] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState({ type: '', message: '' });
  const [hasSearched, setHasSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [sortBy, setSortBy] = useState('price');
  const [featuredTrips, setFeaturedTrips] = useState(() => getFeaturedTrips());
  // Initialise immediately from localStorage so featured trips are filtered
  // on the very first render — no flash of booked trips.
  const [bookedTripIds, setBookedTripIds] = useState(() => getEagerBookedTripIds());
  const [fieldErrors, setFieldErrors] = useState({ departure: '', destination: '', date: '' });

  // Featured trips: always the special-offer list, excluding already booked
  const availableFeaturedTrips = useMemo(
    () => featuredTrips.filter((trip) => !bookedTripIds.includes(Number(trip.id))),
    [bookedTripIds, featuredTrips]
  );

  // Re-sync when user object resolves (covers logout clearing the list)
  useEffect(() => {
    if (!user) {
      setBookedTripIds([]);
      return;
    }
    setBookedTripIds(getDemoBookedTripIds(user));
  }, [user]);

  useEffect(() => {
    const refresh = () => setFeaturedTrips(getFeaturedTrips());
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('sb-trips-changed', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('sb-trips-changed', refresh);
    };
  }, []);

  const handleSearchTrips = () => {
    const nothingSelected = !formData.departure && !formData.destination && !formData.date;
    if (nothingSelected) {
      setFieldErrors({
        departure:   'يرجى تعبئة حقل واحد على الأقل للبحث',
        destination: '',
        date:        '',
      });
      return;
    }
    setFieldErrors({ departure: '', destination: '', date: '' });
    setSearching(true);

    const allTrips = getAllTrips();
    const results = allTrips.filter((trip) => {
      if (bookedTripIds.includes(Number(trip.id))) return false;
      const depOk   = formData.departure    ? trip.from       === formData.departure    : true;
      const destOk  = formData.destination  ? trip.to         === formData.destination  : true;
      const dateOk  = formData.date         ? trip.departDate === formData.date         : true;
      const seatsOk = trip.seats >= formData.passengers;
      return depOk && destOk && dateOk && seatsOk;
    });

    setSearchResults(results);
    setHasSearched(true);
    setSearching(false);
  };

  const sortedSearchResults = useMemo(() => {
    const list = [...searchResults];
    if (sortBy === 'price')    list.sort((a, b) => a.price - b.price);
    if (sortBy === 'time')     list.sort((a, b) => `${a.departDate}${a.departTime}`.localeCompare(`${b.departDate}${b.departTime}`));
    if (sortBy === 'seats')    list.sort((a, b) => b.seats - a.seats);
    return list;
  }, [searchResults, sortBy]);

  const handleClearSearch = () => {
    setHasSearched(false);
    setSearchResults([]);
    setFieldErrors({ departure: '', destination: '', date: '' });
    setSortBy('price');
  };

  const handleBookTrip = async () => {
    if (!selectedTrip) return;

    if (!user) {
      router.push('/login');
      return;
    }

    const passengerName = user.name ?? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
    if (!passengerName || !user.phone) {
      setBookingFeedback({
        type: 'error',
        message: 'يرجى استكمال بياناتك (الاسم ورقم الهاتف) قبل الحجز',
      });
      return;
    }

    setBookingLoading(true);
    setBookingFeedback({ type: '', message: '' });

    try {
      if (bookedTripIds.includes(Number(selectedTrip.id))) {
        setBookingFeedback({
          type: 'error',
          message: 'هذه الرحلة موجودة بالفعل في حجوزاتك',
        });
        return;
      }

      // Temporarily disabled server booking request due backend error.
      // await apiCreateBooking(token, {
      //   tripId: selectedTrip.id,
      //   passengerName,
      //   passengerPhone: user.phone,
      //   paymentMethod: 'CASH',
      // });

      addDemoBooking(user, selectedTrip, passengerName, user.phone);
      const bookedId = Number(selectedTrip.id);
      setBookedTripIds((prev) => Array.from(new Set([...prev, bookedId])));
      setSearchResults((prev) => prev.filter((trip) => Number(trip.id) !== bookedId));
      setBookingFeedback({
        type: 'success',
        message: 'تم الحجز وإضافته إلى رحلاتك المحجوزة',
      });

      setTimeout(() => {
        setSelectedTrip(null);
        router.push('/dashboard');
      }, 900);
    } catch {
      setBookingFeedback({
        type: 'error',
        message: 'تعذر حفظ الحجز محلياً',
      });
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <>
    <main className={styles.main}>
      <Image
        src="/images/bg.png"
        alt="Syria landscape"
        fill
        priority
        sizes="100vw"
        quality={90}
        className={styles.bgImage}
      />
      <div className={styles.overlay} />
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.title}>مرحباً بك في سيريا باص</h1>
          <p className={styles.subtitle}>
            احجز رحلتك بسهولة وأمان عبر سوريا
          </p>
        </div>

        <div className={styles.bookingCard}>
          <div className={styles.bookingForm}>
            <div className={styles.cityInputs}>
              {/* Departure City */}
              <div className={styles.inputGroup}>
                <label className={styles.label}>
                  <FaMapMarkerAlt className={styles.labelIcon} />
                  مدينة الانطلاق
                </label>
                <select
                  value={formData.departure}
                  onChange={(e) => { handleInputChange('departure', e.target.value); setFieldErrors(p => ({ ...p, departure: '' })); }}
                  className={`${styles.select} ${fieldErrors.departure ? styles.inputError : ''}`}
                >
                  <option value="">اختر مدينة الانطلاق</option>
                  {cities.map((city, index) => (
                    <option key={index} value={city}>{city}</option>
                  ))}
                </select>
                {fieldErrors.departure && <span className={styles.fieldError}>{fieldErrors.departure}</span>}
              </div>

              {/* Swap Button */}
              <button 
                type="button" 
                className={styles.swapButton}
                onClick={swapCities}
                title="تبديل المدن"
              >
                <FaExchangeAlt />
              </button>

              {/* Destination City */}
              <div className={styles.inputGroup}>
                <label className={styles.label}>
                  <FaMapMarkerAlt className={styles.labelIcon} />
                  مدينة الوصول
                </label>
                <select
                  value={formData.destination}
                  onChange={(e) => { handleInputChange('destination', e.target.value); setFieldErrors(p => ({ ...p, destination: '' })); }}
                  className={`${styles.select} ${fieldErrors.destination ? styles.inputError : ''}`}
                >
                  <option value="">اختر مدينة الوصول</option>
                  {cities.map((city, index) => (
                    <option key={index} value={city}>{city}</option>
                  ))}
                </select>
                {fieldErrors.destination && <span className={styles.fieldError}>{fieldErrors.destination}</span>}
              </div>

              {/* Travel Date */}
              <div className={styles.inputGroup}>
                <label className={styles.label}>
                  <FaCalendarAlt className={styles.labelIcon} />
                  تاريخ الرحلة
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => { handleInputChange('date', e.target.value); setFieldErrors(p => ({ ...p, date: '' })); }}
                  className={styles.dateInput}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              {/* Passengers Counter */}
              <div className={styles.inputGroup}>
                <label className={styles.label}>
                  <FaUsers className={styles.labelIcon} />
                  مسافرين
                </label>
                <div className={styles.counter}>
                  <button 
                    type="button" 
                    className={styles.counterButton}
                    onClick={decrementPassengers}
                    disabled={formData.passengers <= 1}
                  >
                    -
                  </button>
                  <span className={styles.counterValue}>
                    {formData.passengers}
                  </span>
                  <button 
                    type="button" 
                    className={styles.counterButton}
                    onClick={incrementPassengers}
                    disabled={formData.passengers >= 10}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <button className={styles.searchButton} type="button" onClick={handleSearchTrips}>
              {searching ? 'جاري البحث...' : 'البحث عن رحلات'}
            </button>
          </div>
        </div>
      </div>
    </main>

    {/* ── Search Results (only shown after a search) ── */}
    {hasSearched && (
      <section className={styles.searchResultsSection}>
        <div className={styles.featuredInner}>
          <div className={styles.searchResultsHeader}>
            <div className={styles.searchResultsMeta}>
              <div className={styles.searchResultsIcon}><FaSearch /></div>
              <div>
                <p className={styles.searchResultsTitle}>نتائج البحث</p>
                <p className={styles.searchResultsCount}>
                  {sortedSearchResults.length > 0
                    ? <><strong>{sortedSearchResults.length}</strong> رحلة مطابقة</>
                    : 'لا توجد رحلات مطابقة'}
                </p>
              </div>
            </div>

            <div className={styles.searchResultsTags}>
              {formData.departure && <span className={styles.searchTag}><FaMapMarkerAlt />{formData.departure}</span>}
              {formData.departure && formData.destination && <span className={styles.searchTagSep}>←</span>}
              {formData.destination && <span className={styles.searchTag}><FaMapMarkerAlt />{formData.destination}</span>}
              {formData.date && (
                <>
                  <span className={styles.searchTagSep}>·</span>
                  <span className={styles.searchTag}><FaCalendarAlt />{formData.date}</span>
                </>
              )}
              {formData.passengers > 1 && (
                <>
                  <span className={styles.searchTagSep}>·</span>
                  <span className={styles.searchTag}><FaUsers />{formData.passengers} مسافرين</span>
                </>
              )}
            </div>

            <button className={styles.clearSearchBtn} type="button" onClick={handleClearSearch}>
              <FaTimes /> مسح البحث
            </button>
          </div>

          {sortedSearchResults.length > 0 && (
            <div className={styles.sortBar}>
              <span className={styles.sortLabel}>ترتيب حسب:</span>
              <button className={`${styles.sortBtn} ${sortBy === 'price' ? styles.sortBtnActive : ''}`} onClick={() => setSortBy('price')}>السعر</button>
              <button className={`${styles.sortBtn} ${sortBy === 'time' ? styles.sortBtnActive : ''}`} onClick={() => setSortBy('time')}>الموعد</button>
              <button className={`${styles.sortBtn} ${sortBy === 'seats' ? styles.sortBtnActive : ''}`} onClick={() => setSortBy('seats')}>المقاعد</button>
            </div>
          )}

          {sortedSearchResults.length > 0 ? (
            <div className={styles.tripsGrid}>
              {sortedSearchResults.map((trip) => (
                <div
                  key={trip.id}
                  className={styles.tripCard}
                  style={{ '--card-color': trip.color }}
                  onClick={() => { setSelectedTrip(trip); setBookingFeedback({ type: '', message: '' }); }}
                >
                  <div className={styles.tripCompany}>
                    <div className={styles.companyLogoWrap} style={{ borderColor: trip.color + '33' }}>
                      <Image src={trip.logo} alt={trip.company} width={52} height={52} className={styles.logoImg} />
                    </div>
                    <div className={styles.companyInfo}>
                      <span className={styles.companyName}>{trip.company}</span>
                      <span className={styles.companyLabel}>شركة نقل</span>
                    </div>
                  </div>
                  <div className={styles.tripRoute}>
                    <div className={styles.routeCity}>
                      <span className={styles.routeDot} style={{ background: trip.color }} />
                      <span className={styles.cityName}>{trip.from}</span>
                    </div>
                    <div className={styles.routeLine}>
                      <span className={styles.routeLineBar} />
                      <FaArrowLeft className={styles.routeArrow} style={{ color: trip.color }} />
                      <span className={styles.routeLineBar} />
                    </div>
                    <div className={styles.routeCity}>
                      <span className={styles.routeDot} style={{ background: '#e8edf3', border: `2px solid ${trip.color}` }} />
                      <span className={styles.cityName}>{trip.to}</span>
                    </div>
                  </div>
                  <div className={styles.tripDateTime}>
                    <FaCalendarAlt className={styles.tripDateIcon} />
                    <span>{trip.departDate}</span>
                    <FaClock className={styles.tripDateIcon} />
                    <span>{trip.departTime}</span>
                    {trip.duration && <span className={styles.tripDuration}>{trip.duration}</span>}
                  </div>
                  <div className={styles.tripFooter}>
                    <div className={styles.tripPrice}>
                      <span className={styles.priceValue}>{trip.price.toLocaleString('ar-SY')}</span>
                      <span className={styles.currency}>ل.س</span>
                    </div>
                    <div className={styles.tripSeats}>
                      <FaChair className={styles.seatIcon} />
                      <span>{trip.seats} مقعد</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.tripsEmpty}>
              <FaSearch style={{ fontSize: '2rem', opacity: 0.3, marginBottom: 8 }} />
              <p>جرّب تغيير معايير البحث أو اختر تاريخاً آخر</p>
            </div>
          )}
        </div>
      </section>
    )}

    {/* ── Featured Trips (always visible — special-offer trips only) ── */}
    <section className={styles.featuredSection}>
      <div className={styles.featuredInner}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>رحلات مميزة</h2>
          <p className={styles.sectionCaption}>عروض حصرية بأسعار خاصة — لا تفوّتها</p>
        </div>
        {availableFeaturedTrips.length > 0 ? (
          <div className={styles.tripsGrid}>
            {availableFeaturedTrips.map((trip) => (
              <div
                key={trip.id}
                className={styles.tripCard}
                style={{ '--card-color': trip.color }}
                onClick={() => { setSelectedTrip(trip); setBookingFeedback({ type: '', message: '' }); }}
              >
                <div className={styles.tripCompany}>
                  <div className={styles.companyLogoWrap} style={{ borderColor: trip.color + '33' }}>
                    <Image src={trip.logo} alt={trip.company} width={52} height={52} className={styles.logoImg} />
                  </div>
                  <div className={styles.companyInfo}>
                    <span className={styles.companyName}>{trip.company}</span>
                    <span className={styles.companyLabel}>شركة نقل</span>
                  </div>
                </div>
                <div className={styles.tripRoute}>
                  <div className={styles.routeCity}>
                    <span className={styles.routeDot} style={{ background: trip.color }} />
                    <span className={styles.cityName}>{trip.from}</span>
                  </div>
                  <div className={styles.routeLine}>
                    <span className={styles.routeLineBar} />
                    <FaArrowLeft className={styles.routeArrow} style={{ color: trip.color }} />
                    <span className={styles.routeLineBar} />
                  </div>
                  <div className={styles.routeCity}>
                    <span className={styles.routeDot} style={{ background: '#e8edf3', border: `2px solid ${trip.color}` }} />
                    <span className={styles.cityName}>{trip.to}</span>
                  </div>
                </div>
                <div className={styles.tripDateTime}>
                  <FaCalendarAlt className={styles.tripDateIcon} />
                  <span>{trip.departDate}</span>
                  <FaClock className={styles.tripDateIcon} />
                  <span>{trip.departTime}</span>
                  {trip.duration && <span className={styles.tripDuration}>{trip.duration}</span>}
                </div>
                <div className={styles.tripFooter}>
                  <div className={styles.tripPrice}>
                    <span className={styles.priceValue}>{trip.price.toLocaleString('ar-SY')}</span>
                    <span className={styles.currency}>ل.س</span>
                  </div>
                  <div className={styles.tripSeats}>
                    <FaChair className={styles.seatIcon} />
                    <span>{trip.seats} مقعد</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.tripsEmpty}>
            <p>لقد حجزت جميع الرحلات المميزة 🎉</p>
          </div>
        )}
      </div>
    </section>

    {/* ── How It Works ──────────────────────────────── */}
    <section className={styles.howSection}>
      <div className={styles.sectionInner}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>كيف يعمل؟</h2>
          <p className={styles.sectionCaption}>احجز رحلتك في 3 خطوات بسيطة</p>
        </div>
        <div className={styles.stepsGrid}>
          <div className={styles.stepCard}>
            <div className={styles.stepIconWrap} style={{ background: '#eef4ff', color: '#2a5298' }}>
              <FaSearch />
            </div>
            <div className={styles.stepNumber}>١</div>
            <h3 className={styles.stepTitle}>ابحث عن رحلتك</h3>
            <p className={styles.stepDesc}>اختر مدينة الانطلاق والوصول وتاريخ السفر وعدد المسافرين</p>
          </div>
          <div className={styles.stepConnector}><span /><span /><span /></div>
          <div className={styles.stepCard}>
            <div className={styles.stepIconWrap} style={{ background: '#fff8ee', color: '#f5a623' }}>
              <FaCheckCircle />
            </div>
            <div className={styles.stepNumber}>٢</div>
            <h3 className={styles.stepTitle}>اختر رحلتك</h3>
            <p className={styles.stepDesc}>تصفح الرحلات المتاحة وقارن الأسعار واختر ما يناسبك</p>
          </div>
          <div className={styles.stepConnector}><span /><span /><span /></div>
          <div className={styles.stepCard}>
            <div className={styles.stepIconWrap} style={{ background: '#efffef', color: '#27ae60' }}>
              <FaTicketAlt />
            </div>
            <div className={styles.stepNumber}>٣</div>
            <h3 className={styles.stepTitle}>أكمل الحجز</h3>
            <p className={styles.stepDesc}>أدخل بياناتك وأكمل عملية الدفع واحصل على تذكرتك فوراً</p>
          </div>
        </div>
      </div>
    </section>

    {/* ── Why Choose Us ─────────────────────────────── */}
    <section className={styles.whySection}>
      <div className={styles.sectionInner}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>لماذا سيريا باص؟</h2>
          <p className={styles.sectionCaption}>نقدم لك أفضل تجربة سفر بأعلى معايير الجودة</p>
        </div>
        <div className={styles.featuresGrid}>
          {[
            { icon: <FaShieldAlt />, title: 'دفع آمن ومضمون',      desc: 'جميع معاملاتك المالية محمية بأعلى معايير الأمان',          color: '#2a5298', bg: '#eef4ff' },
            { icon: <FaStar />,      title: 'أسعار تنافسية',        desc: 'احصل على أفضل الأسعار مقارنةً بجميع شركات النقل',          color: '#f5a623', bg: '#fff8ee' },
            { icon: <FaHeadset />,   title: 'دعم على مدار الساعة', desc: 'فريق الدعم جاهز لمساعدتك في أي وقت طوال أيام الأسبوع',    color: '#8e44ad', bg: '#f5eeff' },
            { icon: <FaWifi />,      title: 'حجز إلكتروني سهل',    desc: 'احجز تذكرتك بسهولة من هاتفك أو حاسوبك في أي مكان',        color: '#16a085', bg: '#eafaf6' },
            { icon: <FaBus />,       title: 'أسطول حديث',           desc: 'حافلات مجهزة بأحدث وسائل الراحة والترفيه',                  color: '#c0392b', bg: '#fef0ef' },
            { icon: <FaRoute />,     title: 'شبكة خطوط واسعة',     desc: 'تغطية شاملة لجميع المحافظات والمدن السورية',               color: '#27ae60', bg: '#efffef' },
          ].map((f, i) => (
            <div key={i} className={styles.featureCard}>
              <div className={styles.featureIcon} style={{ background: f.bg, color: f.color }}>
                {f.icon}
              </div>
              <h4 className={styles.featureTitle}>{f.title}</h4>
              <p className={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── Popular Routes ────────────────────────────── */}
    <section className={styles.routesSection}>
      <div className={styles.sectionInner}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>أشهر الخطوط</h2>
          <p className={styles.sectionCaption}>الخطوط الأكثر طلباً بين المسافرين</p>
        </div>
        <div className={styles.routesGrid}>
          {[
            { from: 'دمشق',    to: 'حلب',      trips: 48, minPrice: 20000, duration: '5س' },
            { from: 'دمشق',    to: 'اللاذقية', trips: 35, minPrice: 18000, duration: '4س' },
            { from: 'حلب',     to: 'اللاذقية', trips: 22, minPrice: 15000, duration: '3س' },
            { from: 'دمشق',    to: 'حمص',      trips: 60, minPrice: 8000,  duration: '2س' },
            { from: 'حمص',     to: 'طرطوس',    trips: 30, minPrice: 10000, duration: '2س' },
            { from: 'دمشق',    to: 'درعا',     trips: 40, minPrice: 12000, duration: '1س' },
          ].map((r, i) => (
            <div key={i} className={styles.routeCard}>
              <div className={styles.routeCardCities}>
                <div className={styles.routeCardCity}>
                  <span className={styles.routeCardDot} />
                  <span>{r.from}</span>
                </div>
                <div className={styles.routeCardMid}>
                  <span className={styles.routeCardLine} />
                  <span className={styles.routeCardDuration}>{r.duration}</span>
                  <span className={styles.routeCardLine} />
                </div>
                <div className={styles.routeCardCity}>
                  <span className={styles.routeCardDotOutline} />
                  <span>{r.to}</span>
                </div>
              </div>
              <div className={styles.routeCardFooter}>
                <span className={styles.routeCardTrips}>{r.trips} رحلة يومياً</span>
                <span className={styles.routeCardPrice}>من {r.minPrice.toLocaleString('ar-SY')} ل.س</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── CTA Banner ────────────────────────────────── */}
    <section className={styles.ctaSection}>
      <div className={styles.ctaInner}>
        <div className={styles.ctaText}>
          <h2 className={styles.ctaTitle}>ابدأ رحلتك معنا اليوم</h2>
          <p className={styles.ctaDesc}>سجّل حسابك مجاناً واحصل على عروض حصرية وخصومات خاصة على أول رحلة</p>
        </div>
        <div className={styles.ctaActions}>
          {!user ? (
            <>
              <a href="/register" className={styles.ctaBtnPrimary}>
                <FaMobileAlt />
                إنشاء حساب مجاني
              </a>
              <a href="/login" className={styles.ctaBtnSecondary}>
                تسجيل الدخول
              </a>
            </>
          ) : (
            <button
              type="button"
              className={styles.ctaBtnPrimary}
              onClick={() => router.push('/dashboard')}
            >
              <FaTicketAlt />
              الذهاب إلى حجوزاتي
            </button>
          )}
        </div>
      </div>
    </section>

    {/* Trip Details Modal */}
    {selectedTrip && (
      <div className={styles.modalOverlay} onClick={() => setSelectedTrip(null)}>
        <div className={styles.modal} onClick={(e) => e.stopPropagation()}>

          {/* Modal header stripe */}
          <div className={styles.modalStripe} style={{ background: selectedTrip.color }} />

          {/* Close button */}
          <button className={styles.modalClose} onClick={() => setSelectedTrip(null)}>
            <FaTimes />
          </button>

          {/* Company */}
          <div className={styles.modalCompany}>
            <div className={styles.modalLogoWrap} style={{ borderColor: selectedTrip.color + '44' }}>
              <Image src={selectedTrip.logo} alt={selectedTrip.company} width={64} height={64} className={styles.modalLogo} />
            </div>
            <div>
              <h3 className={styles.modalCompanyName}>{selectedTrip.company}</h3>
              <span className={styles.modalCompanyLabel}>شركة نقل</span>
            </div>
          </div>

          <hr className={styles.modalDivider} />

          {/* Route timeline */}
          <div className={styles.modalRoute}>
            {/* Departure */}
            <div className={styles.modalCity}>
              <div className={styles.modalCityDot} style={{ background: selectedTrip.color }} />
              <div className={styles.modalCityInfo}>
                <span className={styles.modalCityName}>{selectedTrip.from}</span>
                <div className={styles.modalDateTime}>
                  <FaCalendarAlt className={styles.modalIcon} />
                  <span>{selectedTrip.departDate}</span>
                  <FaClock className={styles.modalIcon} />
                  <span>{selectedTrip.departTime}</span>
                </div>
              </div>
            </div>

            {/* Duration line */}
            <div className={styles.modalDurationLine}>
              <div className={styles.modalLine} style={{ borderColor: selectedTrip.color }} />
              <div className={styles.modalDurationBadge} style={{ color: selectedTrip.color, borderColor: selectedTrip.color + '44' }}>
                <FaBus />
                <span>{selectedTrip.duration}</span>
              </div>
              <div className={styles.modalLine} style={{ borderColor: selectedTrip.color }} />
            </div>

            {/* Arrival */}
            <div className={styles.modalCity}>
              <div className={styles.modalCityDot} style={{ background: '#e8edf3', border: `3px solid ${selectedTrip.color}` }} />
              <div className={styles.modalCityInfo}>
                <span className={styles.modalCityName}>{selectedTrip.to}</span>
                <div className={styles.modalDateTime}>
                  <FaCalendarAlt className={styles.modalIcon} />
                  <span>{selectedTrip.arrivalDate}</span>
                  <FaClock className={styles.modalIcon} />
                  <span>{selectedTrip.arrivalTime}</span>
                </div>
              </div>
            </div>
          </div>

          <hr className={styles.modalDivider} />

          {/* Details row */}
          <div className={styles.modalDetails}>
            <div className={styles.modalDetailItem}>
              <FaChair className={styles.modalDetailIcon} />
              <span className={styles.modalDetailLabel}>المقاعد المتاحة</span>
              <span className={styles.modalDetailValue}>{selectedTrip.seats} مقعد</span>
            </div>
            <div className={styles.modalDetailItem}>
              <FaUsers className={styles.modalDetailIcon} />
              <span className={styles.modalDetailLabel}>نوع الرحلة</span>
              <span className={styles.modalDetailValue}>مقاعد VIP</span>
            </div>
          </div>

          {/* Footer: price + book button */}
          <div className={styles.modalFooter}>
            <div className={styles.modalPrice}>
              <span className={styles.modalPriceLabel}>السعر</span>
              <div className={styles.modalPriceValue}>
                {selectedTrip.price.toLocaleString('ar-SY')}
                <span className={styles.modalCurrency}> ل.س</span>
              </div>
            </div>
            {bookingFeedback.message && (
              <div
                className={
                  bookingFeedback.type === 'success'
                    ? styles.bookingAlertSuccess
                    : styles.bookingAlertError
                }
              >
                {bookingFeedback.message}
              </div>
            )}
            <button
              className={styles.bookButton}
              style={{ background: selectedTrip.color }}
              onClick={handleBookTrip}
              disabled={bookingLoading}
            >
              <FaTicketAlt />
              {bookingLoading ? 'جاري الحجز...' : 'احجز الآن'}
            </button>
          </div>

        </div>
      </div>
    )}
    </>
  );
}
