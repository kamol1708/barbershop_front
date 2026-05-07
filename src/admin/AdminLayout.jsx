import { NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clearAdminSession, readAdminSession } from '../lib/adminSession.js'

function BrandIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 7.5a1.5 1.5 0 1 1-3 0a1.5 1.5 0 0 1 3 0Zm0 9a1.5 1.5 0 1 1-3 0a1.5 1.5 0 0 1 3 0Zm9-10.5-5.5 5.5m0 0L18 17m-5.5-5.5L9.5 8.5m3 3L9.5 14.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function GridIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="4" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="4" y="14" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="14" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

function UsersIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M16.5 18a3.5 3.5 0 0 0-7 0M13 8.5a3 3 0 1 1-6 0a3 3 0 0 1 6 0Zm7 9.5a3.2 3.2 0 0 0-4-3.1M15.5 5.5a2.8 2.8 0 0 1 0 5.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 3v3M17 3v3M4 9h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 7l5 5l-5 5M19 12H9M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function AdminLayout({ children }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const session = readAdminSession()

  function handleSignOut(event) {
    event.preventDefault()
    clearAdminSession()
    navigate('/login', { replace: true })
  }

  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark">
            <BrandIcon />
          </div>
          <div>
            <h2>{t('common.brand')}</h2>
            <p>{t('common.adminPanel')}</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={({ isActive }) => `sidebar-link${isActive ? '' : ' sidebar-link-muted'}`}>
            <GridIcon />
            <span>{t('common.dashboard')}</span>
          </NavLink>
          <NavLink to="/dashboard/barbers" className={({ isActive }) => `sidebar-link${isActive ? '' : ' sidebar-link-muted'}`}>
            <UsersIcon />
            <span>{t('common.barbers')}</span>
          </NavLink>
          <NavLink to="/dashboard/bookings" className={({ isActive }) => `sidebar-link${isActive ? '' : ' sidebar-link-muted'}`}>
            <CalendarIcon />
            <span>{t('common.bookings')}</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-account">
            <div className="sidebar-account-avatar">A</div>
            <div>
              <strong>{session?.user?.full_name || t('common.admin')}</strong>
              <span>{session?.user?.username || 'admin'}</span>
            </div>
          </div>

          <NavLink to="/login" className="sidebar-signout" onClick={handleSignOut}>
            <LogoutIcon />
            <span>{t('common.signOut')}</span>
          </NavLink>
        </div>
      </aside>

      <section className="dashboard-content">{children}</section>
    </main>
  )
}

export default AdminLayout
