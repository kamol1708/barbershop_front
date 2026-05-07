import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

function BrandIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

function RoleSelectPage() {
  const { t } = useTranslation()

  return (
    <main className="role-select-page">
      <section className="role-select-shell">
        <div className="role-select-brand">
          <div className="role-select-mark">
            <BrandIcon />
          </div>
          <strong>{t('common.brand')}</strong>
          <span>{t('portal.subtitle')}</span>
        </div>

        <header className="role-select-header">
          <h1>{t('portal.title')}</h1>
          <p>{t('portal.description')}</p>
        </header>

        <div className="role-select-grid">
          <Link to="/customer/login" className="role-select-card">
            <small>{t('portal.customerBadge')}</small>
            <strong>{t('portal.customerTitle')}</strong>
            <span>{t('portal.customerDescription')}</span>
          </Link>

          <Link to="/barber/login" className="role-select-card">
            <small>{t('portal.barberBadge')}</small>
            <strong>{t('portal.barberTitle')}</strong>
            <span>{t('portal.barberDescription')}</span>
          </Link>

          <Link to="/login" className="role-select-card">
            <small>{t('portal.adminBadge')}</small>
            <strong>{t('portal.adminTitle')}</strong>
            <span>{t('portal.adminDescription')}</span>
          </Link>
        </div>
      </section>
    </main>
  )
}

export default RoleSelectPage
