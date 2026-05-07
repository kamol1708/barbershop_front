import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

function HomeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 10.5L12 4l8 6.5V20H4v-9.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 12a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7Zm-6 7a6 6 0 0 1 12 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ScissorsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

function MobileNav() {
  const { t } = useTranslation()

  return (
    <nav className="mobile-app-nav">
      <NavLink to="/mobile" end className={({ isActive }) => `mobile-app-nav-link${isActive ? ' mobile-app-nav-link-active' : ''}`}>
        <HomeIcon />
        <span>{t('mobile.home')}</span>
      </NavLink>
      <NavLink to="/mobile/customer/login" className={({ isActive }) => `mobile-app-nav-link${isActive ? ' mobile-app-nav-link-active' : ''}`}>
        <UserIcon />
        <span>{t('mobile.customer')}</span>
      </NavLink>
      <NavLink to="/mobile/barber/login" className={({ isActive }) => `mobile-app-nav-link${isActive ? ' mobile-app-nav-link-active' : ''}`}>
        <ScissorsIcon />
        <span>{t('mobile.barber')}</span>
      </NavLink>
    </nav>
  )
}

export default MobileNav
