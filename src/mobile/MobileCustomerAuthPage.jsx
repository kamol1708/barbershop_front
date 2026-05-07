import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { userAuth } from '../lib/api.js'
import { readCustomerSession, saveCustomerSession } from '../lib/customerSession.js'
import MobileNav from './MobileNav.jsx'
import './mobile.css'

function MobileCustomerAuthPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('+998 ')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const session = readCustomerSession()
    if (session?.user) {
      navigate('/mobile', { replace: true })
    }
  }, [navigate])

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setLoading(true)
      setError('')
      const session = await userAuth({
        fullName: fullName.trim(),
        phone: phone.trim(),
      })
      saveCustomerSession(session)
      navigate(location.state?.from || '/mobile', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mobile-app-shell">
      <section className="mobile-app-screen mobile-app-screen-auth">
        <header className="mobile-auth-header">
          <p>{t('mobile.customer')}</p>
          <h1>{t('customer.title')}</h1>
          <span>{t('customer.subtitle')}</span>
        </header>

        <form className="mobile-auth-form" onSubmit={handleSubmit}>
          <label className="mobile-auth-field">
            <span>{t('customer.fullName')}</span>
            <input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder={t('customer.fullNamePlaceholder')} required />
          </label>
          <label className="mobile-auth-field">
            <span>{t('customer.phone')}</span>
            <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+998 90 123 45 67" required />
          </label>
          {error ? <p className="mobile-auth-error">{error}</p> : null}
          <button type="submit" className="mobile-auth-submit" disabled={loading}>
            {loading ? t('customer.signingIn') : t('customer.continue')}
          </button>
        </form>

        <div className="mobile-auth-footer">
          <Link to="/mobile">{t('customer.backToBooking')}</Link>
        </div>

        <MobileNav />
      </section>
    </main>
  )
}

export default MobileCustomerAuthPage
