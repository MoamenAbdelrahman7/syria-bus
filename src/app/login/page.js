'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaBus } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import styles from './login.module.css';

const LoginPage = () => {
  const router = useRouter();
  const { login, user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [user, loading, router]);

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setError('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const result = await login(formData);

    if (result.success) {
      router.push('/dashboard');
    } else {
      setError(result.error);
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginCard}>
        <div className={styles.loginHeader}>
          <div className={styles.logo}>
            <FaBus className={styles.logoIcon} />
            <span className={styles.logoText}>Syria Bus</span>
          </div>
          <h2 className={styles.title}>تسجيل الدخول</h2>
          <p className={styles.subtitle}>مرحباً بك مرة أخرى</p>
        </div>

        {error && <div className={styles.errorBanner}>{error}</div>}

        <form className={styles.loginForm} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label htmlFor="email" className={styles.label}>البريد الإلكتروني</label>
            <div className={styles.inputWrapper}>
              <FaUser className={styles.inputIcon} />
              <input
                type="email" id="email" name="email"
                value={formData.email} onChange={handleChange}
                className={styles.input} placeholder="أدخل بريدك الإلكتروني"
                required dir="rtl"
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password" className={styles.label}>كلمة المرور</label>
            <div className={styles.inputWrapper}>
              <FaLock className={styles.inputIcon} />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password" name="password"
                value={formData.password} onChange={handleChange}
                className={styles.input} placeholder="أدخل كلمة المرور"
                required dir="rtl"
              />
              <button type="button" className={styles.passwordToggle} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className={styles.formOptions}>
            <label className={styles.checkbox}>
              <input type="checkbox" />
              <span className={styles.checkmark}></span>
              تذكرني
            </label>
            <Link href="/forgot-password" className={styles.forgotPassword}>نسيت كلمة المرور؟</Link>
          </div>

          <button type="submit" className={styles.submitButton} disabled={isLoading}>
            {isLoading ? <div className={styles.spinner}></div> : 'تسجيل الدخول'}
          </button>
        </form>

        <div className={styles.loginFooter}>
          <p className={styles.signupPrompt}>
            ليس لديك حساب؟{' '}
            <Link href="/register" className={styles.signupLink}>إنشاء حساب جديد</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

