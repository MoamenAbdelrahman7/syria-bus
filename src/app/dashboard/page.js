'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import {
  FaTicketAlt, FaCheckCircle, FaClock, FaBus,
  FaMapMarkerAlt, FaCalendarAlt, FaSignOutAlt, FaUser, FaTimesCircle, FaSearch
} from 'react-icons/fa';
import styles from './dashboard.module.css';
import { getDemoBookings, removeDemoBooking } from '@/lib/demoBookings';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  const displayedBookings = useMemo(() => (user ? getDemoBookings(user) : []), [user, version]);
  const confirmed = displayedBookings.filter(b => b.status === 'CONFIRMED' || b.status === 'confirmed');
  const waiting   = displayedBookings.filter(b => b.status === 'PENDING'   || b.status === 'waiting');

  if (loading || !user) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingSpinner} />
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleCancel = (bookingId) => {
    if (!confirm('هل تريد إلغاء هذا الحجز؟')) return;
    removeDemoBooking(user, bookingId);
    setVersion((v) => v + 1);
  };

  const statusLabel = (s) => {
    if (s === 'CONFIRMED' || s === 'confirmed') return 'مؤكد';
    if (s === 'CANCELLED' || s === 'cancelled') return 'ملغى';
    return 'قيد الانتظار';
  };
  const statusClass = (s) => {
    if (s === 'CONFIRMED' || s === 'confirmed') return styles.badgeConfirmed;
    if (s === 'CANCELLED' || s === 'cancelled') return styles.badgeCancelled;
    return styles.badgeWaiting;
  };

  return (
    <div className={styles.page}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarBrand}>
          <FaBus className={styles.brandIcon} />
          <span>Syria Bus</span>
        </div>

        <div className={styles.userCard}>
          <div className={styles.avatarCircle}>
            {user.name ? user.name.split(' ').map(w => w[0]).slice(0,2).join('') : (user.firstName?.[0] ?? '') + (user.lastName?.[0] ?? '')}
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user.name ?? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim()}</span>
            <span className={styles.userEmail}>{user.email}</span>
          </div>
        </div>

        <nav className={styles.sideNav}>
          <button className={`${styles.navItem} ${styles.navItemActive}`}>
            <FaTicketAlt /> حجوزاتي
          </button>
          <button className={styles.navItem} onClick={() => router.push('/')}>
            <FaBus /> الرحلات
          </button>
          <button className={styles.navItem} onClick={() => router.push('/profile')}>
            <FaUser /> الملف الشخصي
          </button>
        </nav>

        <button className={styles.logoutBtn} onClick={handleLogout}>
          <FaSignOutAlt /> تسجيل الخروج
        </button>
      </aside>

      <main className={styles.main}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.greeting}>مرحباً، {user.name?.split(' ')[0] ?? user.firstName} 👋</h1>
            <p className={styles.greetingSub}>هذا ملخص حجوزاتك</p>
          </div>
          <button className={styles.newBookingBtn} onClick={() => router.push('/')}>
            + حجز رحلة جديدة
          </button>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statCard} style={{ '--stat-color': 'var(--primary)' }}>
            <div className={styles.statIcon} style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
              <FaTicketAlt />
            </div>
            <div>
              <p className={styles.statLabel}>إجمالي الحجوزات</p>
              <p className={styles.statValue}>{displayedBookings.length}</p>
            </div>
          </div>

          <div className={styles.statCard} style={{ '--stat-color': '#16a34a' }}>
            <div className={styles.statIcon} style={{ background: '#F0FDF4', color: '#16a34a' }}>
              <FaCheckCircle />
            </div>
            <div>
              <p className={styles.statLabel}>حجوزات مؤكدة</p>
              <p className={styles.statValue}>{confirmed.length}</p>
            </div>
          </div>

          <div className={styles.statCard} style={{ '--stat-color': '#D97706' }}>
            <div className={styles.statIcon} style={{ background: '#FFFBEB', color: '#D97706' }}>
              <FaClock />
            </div>
            <div>
              <p className={styles.statLabel}>قيد الانتظار</p>
              <p className={styles.statValue}>{waiting.length}</p>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>رحلاتي المحجوزة</h2>

          {displayedBookings.length === 0 ? (
            <div className={styles.empty}>
              <FaSearch className={styles.emptyIcon} />
              <p>لا توجد حجوزات بعد</p>
              <p className={styles.emptyHint}>ابحث عن رحلة واحجز مقعدك الآن</p>
              <button className={styles.emptyCta} onClick={() => router.push('/')}>
                <FaBus /> تصفح الرحلات
              </button>
            </div>
          ) : (
            <div className={styles.bookingsList}>
              {displayedBookings.map((b) => {
                const trip    = b.trip ?? {};
                const origin  = trip.originCity?.nameAr      ?? b.from ?? '—';
                const dest    = trip.destinationCity?.nameAr ?? b.to   ?? '—';
                const company = trip.company?.nameAr ?? trip.company?.name ?? b.company ?? '—';
                const depart  = trip.departureTime
                  ? new Date(trip.departureTime).toLocaleString('ar-SY', { dateStyle: 'medium', timeStyle: 'short' })
                  : b.departDate ?? '—';
                const price   = trip.price ?? b.price ?? 0;
                const isCancellable = b.status === 'PENDING' || b.status === 'CONFIRMED';

                return (
                  <div key={b.id} className={styles.bookingCard}>
                    <div className={styles.bookingTop}>
                      <div className={styles.bookingCompany}>
                        <div className={styles.companyLogoWrap}>
                          <Image src="/images/company-placeholder.svg" alt={company} width={40} height={40} />
                        </div>
                        <span className={styles.companyName}>{company}</span>
                      </div>
                      <span className={statusClass(b.status)}>{statusLabel(b.status)}</span>
                    </div>

                    <div className={styles.bookingRoute}>
                      <div className={styles.routePoint}>
                        <FaMapMarkerAlt className={styles.routeIcon} />
                        <span>{origin}</span>
                      </div>
                      <div className={styles.routeDashes} />
                      <div className={styles.routePoint}>
                        <FaMapMarkerAlt className={styles.routeIconDest} />
                        <span>{dest}</span>
                      </div>
                    </div>

                    <div className={styles.bookingDetails}>
                      <div className={styles.detailItem}>
                        <FaCalendarAlt className={styles.detailIcon} />
                        <span>{depart}</span>
                      </div>
                      {b.passengerName && (
                        <div className={styles.detailItem}>
                          <FaUser className={styles.detailIcon} />
                          <span>{b.passengerName}</span>
                        </div>
                      )}
                      <div className={styles.bookingPrice}>
                        {Number(price).toLocaleString('ar-SY')} ل.س
                      </div>
                    </div>

                    {isCancellable && (
                      <button className={styles.cancelBtn} onClick={() => handleCancel(b.id)}>
                        <FaTimesCircle /> إلغاء الحجز
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
