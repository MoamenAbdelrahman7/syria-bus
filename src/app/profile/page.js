'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { FaUser, FaEnvelope, FaPhone, FaBus, FaArrowRight } from 'react-icons/fa';
import styles from './profile.module.css';

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  if (loading || !user) {
    return <div className={styles.loading}><div className={styles.spinner} /></div>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <button className={styles.backBtn} onClick={() => router.push('/dashboard')}>
          <FaArrowRight /> العودة للوحة التحكم
        </button>

        <div className={styles.card}>
          <div className={styles.avatarWrap}>
            <div className={styles.avatar}>
              {user.name ? user.name.split(' ').map(w => w[0]).slice(0,2).join('') : '?'}
            </div>
          </div>
          <h2 className={styles.name}>{user.name ?? 'مستخدم'}</h2>
          <span className={styles.role}>
            {user.role === 'ADMIN' ? 'مشرف' : user.role === 'COMPANY' ? 'شركة' : 'مسافر'}
          </span>

          <div className={styles.info}>
            <div className={styles.infoRow}>
              <FaEnvelope className={styles.infoIcon} />
              <span>{user.email}</span>
            </div>
            {user.phone && (
              <div className={styles.infoRow}>
                <FaPhone className={styles.infoIcon} />
                <span>{user.phone}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
