'use client';
import Link from 'next/link';
import { FaBus } from 'react-icons/fa';

export default function NotFound() {
  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      direction: 'rtl',
      textAlign: 'center',
      padding: '40px 20px',
    }}>
      <FaBus style={{ fontSize: '3.5rem', color: 'var(--primary)', opacity: 0.3 }} />
      <h1 style={{ fontSize: '5rem', fontWeight: 900, color: 'var(--primary)', lineHeight: 1 }}>404</h1>
      <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', maxWidth: 400 }}>
        الصفحة التي تبحث عنها غير موجودة أو تم نقلها
      </p>
      <Link
        href="/"
        style={{
          marginTop: '12px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 28px',
          borderRadius: '10px',
          background: 'var(--primary)',
          color: 'var(--white)',
          fontWeight: 700,
          fontSize: '0.95rem',
          textDecoration: 'none',
          transition: 'opacity 0.2s',
        }}
      >
        العودة للصفحة الرئيسية
      </Link>
    </div>
  );
}
