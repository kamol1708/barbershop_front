import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { userAuth } from '../lib/api.js'
import { readCustomerSession, saveCustomerSession } from '../lib/customerSession.js'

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

function CustomerAuthPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('+998 ')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const session = readCustomerSession()
    if (session?.user) {
      navigate('/booking/my-bookings', { replace: true })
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
        password: password.trim(),
      })
      saveCustomerSession(session)
      navigate(location.state?.from || '/booking/my-bookings', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="customer-auth-page">
      <section className="customer-auth-card">
        <div className="customer-auth-brand">
          <div className="customer-auth-brandmark">
            <BrandIcon />
          </div>
          <span>{t('customer.badge')}</span>
        </div>

        <header className="customer-auth-header">
          <h1>{t('customer.title')}</h1>
          <p>{t('customer.subtitle')}</p>
        </header>

        <form className="customer-auth-form" onSubmit={handleSubmit}>
          <label className="customer-auth-field">
            <span>{t('customer.fullName')}</span>
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder={t('customer.fullNamePlaceholder')}
              required
            />
          </label>

          <label className="customer-auth-field">
            <span>{t('customer.phone')}</span>
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+998 90 123 45 67"
              required
            />
          </label>

          <label className="customer-auth-field">
            <span>{t('customer.password')}</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t('customer.passwordPlaceholder')}
              required
            />
          </label>

          {error ? <p className="customer-auth-error">{error}</p> : null}

          <button type="submit" className="customer-auth-submit" disabled={loading}>
            {loading ? t('customer.signingIn') : t('customer.continue')}
          </button>
        </form>
      </section>
    </main>
  )
}

export default CustomerAuthPage
