'use client';
import React, { useEffect, useState } from 'react';
import { FaBus, FaSignOutAlt, FaTachometerAlt, FaBars, FaTimes } from 'react-icons/fa';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { isAdminLoggedIn } from '@/lib/tripStore';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hideNavbar, setHideNavbar] = useState(false);

  useEffect(() => {
    const sync = () => setHideNavbar(isAdminLoggedIn());
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    window.addEventListener('sb-admin-auth-change', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
      window.removeEventListener('sb-admin-auth-change', sync);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    router.push('/');
  };

  const closeMenu = () => setMenuOpen(false);

  if (hideNavbar) return null;

  return (
    <nav className={styles.navbar}>
      <div className={styles.navContainer}>
        <Link href="/" className={styles.logo} onClick={closeMenu}>
          <FaBus className={styles.logoIcon} />
          <span className={styles.logoText}>Syria Bus</span>
        </Link>

        <button
          className={styles.hamburger}
          onClick={() => setMenuOpen((p) => !p)}
          aria-label="القائمة"
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <div className={`${styles.authButtons} ${menuOpen ? styles.authButtonsOpen : ''}`}>
          {user ? (
            <>
              <Link href="/dashboard" className={styles.dashboardButton} onClick={closeMenu}>
                <FaTachometerAlt />
                <span>لوحة التحكم</span>
              </Link>
              {(user.role === 'COMPANY' || user.role === 'ADMIN') && (
                <Link href="/admin-panel" className={styles.dashboardButton} onClick={closeMenu}>
                  <FaBus />
                  <span>إدارة الرحلات</span>
                </Link>
              )}
              <div className={styles.userChip}>
                <div className={styles.avatarMini}>
                  {user.name ? user.name.split(' ').map(w => w[0]).slice(0,2).join('') : (user.firstName?.[0] ?? '') + (user.lastName?.[0] ?? '')}
                </div>
                <span>{user.name?.split(' ')[0] ?? user.firstName}</span>
              </div>
              <button className={styles.logoutButton} onClick={handleLogout} title="تسجيل الخروج">
                <FaSignOutAlt />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.loginButton} onClick={closeMenu}>
                تسجيل الدخول
              </Link>
              <Link href="/register" className={styles.registerButton} onClick={closeMenu}>
                انشاء حساب
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
