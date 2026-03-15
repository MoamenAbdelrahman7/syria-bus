'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaBus, FaLock, FaSignOutAlt, FaPlus, FaEdit, FaTrash, FaStar } from 'react-icons/fa';
import {
  adminLogin, adminLogout, isAdminLoggedIn,
  getAdminTrips, addTrip, updateTrip, deleteTrip,
  CITIES, COMPANIES,
} from '@/lib/tripStore';
import { useAuth } from '@/context/AuthContext';
import styles from './page.module.css';

const EMPTY = {
  company: '', from: '', to: '',
  price: '', seats: '',
  departDate: '', departTime: '',
  arrivalDate: '', arrivalTime: '',
  featured: false,
};

export default function AdminPanelPage() {
  const router  = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [hydrated, setHydrated] = useState(false);
  const [authed,   setAuthed]   = useState(false);
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loginErr, setLoginErr] = useState('');

  const [trips,    setTrips]    = useState([]);
  const [form,     setForm]     = useState(EMPTY);
  const [editing,  setEditing]  = useState(null);  // trip id being edited
  const [showForm, setShowForm] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', msg: '' });

  /* hydrate on client — defer setState to avoid sync-in-effect lint error */
  useEffect(() => {
    const loggedIn = isAdminLoggedIn();
    const loaded   = loggedIn ? getAdminTrips() : [];
    const timer = setTimeout(() => {
      setAuthed(loggedIn);
      setTrips(loaded);
      setHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  /* refresh trips whenever store changes */
  useEffect(() => {
    const refresh = () => setTrips(getAdminTrips());
    window.addEventListener('sb-trips-changed', refresh);
    return () => window.removeEventListener('sb-trips-changed', refresh);
  }, []);

  const reload = () => setTrips(getAdminTrips());

  /* ── Auth ── */
  const handleLogin = (e) => {
    e.preventDefault();
    const res = adminLogin(email, password);
    if (res.success) { setAuthed(true); setTrips(getAdminTrips()); setLoginErr(''); }
    else setLoginErr(res.error);
  };

  const handleLogout = () => { adminLogout(); setAuthed(false); };

  /* ── Form ── */
  const set = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const resetForm = () => { setForm(EMPTY); setEditing(null); setShowForm(false); };

  const showFeedback = (type, msg) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback({ type: '', msg: '' }), 3000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.company || !form.from || !form.to || !form.price || !form.seats || !form.departDate || !form.departTime) {
      showFeedback('error', 'يرجى تعبئة جميع الحقول المطلوبة (*)');
      return;
    }
    if (form.from === form.to) {
      showFeedback('error', 'مدينة الانطلاق ومدينة الوصول لا يمكن أن تكونا متساويتين');
      return;
    }

    if (editing !== null) {
      updateTrip(editing, form);
      showFeedback('success', 'تم تحديث الرحلة بنجاح');
    } else {
      addTrip(form);
      showFeedback('success', form.featured
        ? 'تم إنشاء الرحلة وستظهر في القسم المميز وفي البحث'
        : 'تم إنشاء الرحلة وستظهر في نتائج البحث');
    }
    resetForm();
    reload();
  };

  const handleEdit = (trip) => {
    setEditing(trip.id);
    setForm({
      company:     trip.company,
      from:        trip.from,
      to:          trip.to,
      price:       String(trip.price),
      seats:       String(trip.seats),
      departDate:  trip.departDate,
      departTime:  trip.departTime,
      arrivalDate: trip.arrivalDate || '',
      arrivalTime: trip.arrivalTime || '',
      featured:    Boolean(trip.featured),
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    if (!confirm('هل تريد حذف هذه الرحلة نهائياً؟')) return;
    deleteTrip(id);
    reload();
    showFeedback('success', 'تم حذف الرحلة');
  };

  /* ── Guards ── */
  if (!hydrated) return <div className={styles.loading}><div className={styles.spinner} /></div>;

  if (!authLoading && user && user.role !== 'ADMIN') {
    return (
      <div className={styles.page}>
        <div className={styles.unauthorized}>
          <h2>غير مصرح</h2>
          <p>لوحة المشرف متاحة لحساب المشرف فقط.</p>
          <button className={styles.submitBtn} style={{ marginTop: 16 }} onClick={() => router.push('/')}>
            العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  /* ── Login screen ── */
  if (!authed) {
    return (
      <div className={styles.page}>
        <div className={styles.loginWrap}>
          <div className={styles.loginCard}>
            <div className={styles.loginIcon}><FaLock /></div>
            <h2 className={styles.loginTitle}>لوحة تحكم المشرف</h2>
            <p className={styles.loginSubtitle}>سجّل الدخول لإدارة الرحلات</p>
            {loginErr && <div className={styles.error}>{loginErr}</div>}
            <form onSubmit={handleLogin} className={styles.loginForm}>
              <input type="email" placeholder="البريد الإلكتروني" value={email}
                onChange={(e) => setEmail(e.target.value)} required />
              <input type="password" placeholder="كلمة المرور" value={password}
                onChange={(e) => setPassword(e.target.value)} required />
              <button type="submit" className={styles.submitBtn}>تسجيل الدخول</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  /* ── Dashboard ── */
  const featured = trips.filter((t) => t.featured).length;
  const total    = trips.length;

  return (
    <div className={styles.page}>
      <div className={styles.container}>

        {/* Header */}
        <div className={styles.header}>
          <div>
            <div className={styles.adminBrand}><FaBus /> Syria Bus — لوحة المشرف</div>
            <h1 className={styles.title}>إدارة الرحلات</h1>
            <p className={styles.subtitle}>
              الرحلات المُنشأة تظهر فوراً في الموقع — {total} رحلة إجمالاً، {featured} مميزة
            </p>
          </div>
          <div className={styles.headerActions}>
            <button className={styles.homeBtn} onClick={() => router.push('/')}>الموقع الرئيسي</button>
            <button className={`${styles.homeBtn} ${styles.logoutAdminBtn}`} onClick={handleLogout}>
              <FaSignOutAlt /> خروج
            </button>
          </div>
        </div>

        {/* Feedback */}
        {feedback.msg && (
          <div className={feedback.type === 'success' ? styles.success : styles.error}>
            {feedback.msg}
          </div>
        )}

        {/* Add button */}
        {!showForm && (
          <button className={styles.addBtn} onClick={() => { setShowForm(true); setEditing(null); setForm(EMPTY); }}>
            <FaPlus /> إنشاء رحلة جديدة
          </button>
        )}

        {/* Form */}
        {showForm && (
          <form className={styles.formCard} onSubmit={handleSubmit}>
            <h3>{editing !== null ? 'تعديل الرحلة' : 'إنشاء رحلة جديدة'}</h3>

            <div className={styles.grid}>
              <div>
                <label>الشركة *</label>
                <select value={form.company} onChange={(e) => set('company', e.target.value)} required>
                  <option value="">اختر</option>
                  {COMPANIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label>مدينة الانطلاق *</label>
                <select value={form.from} onChange={(e) => set('from', e.target.value)} required>
                  <option value="">اختر</option>
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label>مدينة الوصول *</label>
                <select value={form.to} onChange={(e) => set('to', e.target.value)} required>
                  <option value="">اختر</option>
                  {CITIES.filter((c) => c !== form.from).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label>السعر (ل.س) *</label>
                <input type="number" min="1" value={form.price} onChange={(e) => set('price', e.target.value)} required />
              </div>
              <div>
                <label>عدد المقاعد *</label>
                <input type="number" min="1" max="60" value={form.seats} onChange={(e) => set('seats', e.target.value)} required />
              </div>
              <div>
                <label>تاريخ الانطلاق *</label>
                <input type="date" value={form.departDate} onChange={(e) => set('departDate', e.target.value)} required />
              </div>
              <div>
                <label>وقت الانطلاق *</label>
                <input type="time" value={form.departTime} onChange={(e) => set('departTime', e.target.value)} required />
              </div>
              <div>
                <label>تاريخ الوصول</label>
                <input type="date" value={form.arrivalDate} onChange={(e) => set('arrivalDate', e.target.value)} />
              </div>
              <div>
                <label>وقت الوصول</label>
                <input type="time" value={form.arrivalTime} onChange={(e) => set('arrivalTime', e.target.value)} />
              </div>
            </div>

            <label className={styles.featuredToggle}>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => set('featured', e.target.checked)}
              />
              <FaStar className={styles.starIcon} />
              <span>رحلة مميزة — تظهر في قسم &ldquo;رحلات مميزة&rdquo; في الصفحة الرئيسية</span>
            </label>

            <div className={styles.formActions}>
              <button type="button" className={styles.cancelBtn} onClick={resetForm}>إلغاء</button>
              <button type="submit" className={styles.submitBtn}>
                {editing !== null ? 'حفظ التعديل' : 'إنشاء الرحلة'}
              </button>
            </div>
          </form>
        )}

        {/* Table */}
        <div className={styles.tableCard}>
          <h3>جميع الرحلات ({total})</h3>
          {total === 0 ? (
            <div className={styles.emptyTable}>
              <FaBus className={styles.emptyTableIcon} />
              <p>لا توجد رحلات بعد — أنشئ أول رحلة بالضغط على الزر أعلاه</p>
            </div>
          ) : (
            <div className={styles.tableWrap}>
              <table>
                <thead>
                  <tr>
                    <th>مميزة</th>
                    <th>الشركة</th>
                    <th>من</th>
                    <th>إلى</th>
                    <th>التاريخ</th>
                    <th>الوقت</th>
                    <th>السعر</th>
                    <th>المقاعد</th>
                    <th>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {trips.map((t) => (
                    <tr key={t.id} className={t.featured ? styles.featuredRow : ''}>
                      <td>{t.featured ? <FaStar className={styles.starCell} /> : '—'}</td>
                      <td>{t.company}</td>
                      <td>{t.from}</td>
                      <td>{t.to}</td>
                      <td>{t.departDate}</td>
                      <td>{t.departTime}</td>
                      <td>{Number(t.price).toLocaleString('ar-SY')} ل.س</td>
                      <td>{t.seats}</td>
                      <td className={styles.actions}>
                        <button onClick={() => handleEdit(t)}><FaEdit /> تعديل</button>
                        <button className={styles.deleteBtn} onClick={() => handleDelete(t.id)}>
                          <FaTrash /> حذف
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
