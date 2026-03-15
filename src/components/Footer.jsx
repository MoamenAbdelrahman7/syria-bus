'use client';
import Link from 'next/link';
import { FaBus, FaPhone, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <div className={styles.logo}>
            <FaBus className={styles.logoIcon} />
            <span>Syria Bus</span>
          </div>
          <p className={styles.brandDesc}>
            منصة حجز تذاكر الحافلات الأولى في سوريا. احجز رحلتك بسهولة وأمان.
          </p>
        </div>

        <div className={styles.col}>
          <h4 className={styles.colTitle}>روابط سريعة</h4>
          <Link href="/">الصفحة الرئيسية</Link>
          <Link href="/login">تسجيل الدخول</Link>
          <Link href="/register">إنشاء حساب</Link>
          <Link href="/dashboard">حجوزاتي</Link>
        </div>

        <div className={styles.col}>
          <h4 className={styles.colTitle}>تواصل معنا</h4>
          <span><FaPhone className={styles.contactIcon} /> +963 11 000 0000</span>
          <span><FaEnvelope className={styles.contactIcon} /> info@syriabus.sy</span>
          <span><FaMapMarkerAlt className={styles.contactIcon} /> دمشق، سوريا</span>
        </div>
      </div>

      <div className={styles.bottom}>
        <p>© {new Date().getFullYear()} Syria Bus. جميع الحقوق محفوظة.</p>
      </div>
    </footer>
  );
}
