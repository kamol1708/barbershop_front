import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { barberLogin } from '../lib/api.js'
import { readBarberSession, saveBarberSession } from '../lib/barberSession.js'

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

function BarberAuthPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const session = readBarberSession()
    if (session?.user) {
      navigate('/barber/bookings', { replace: true })
    }
  }, [navigate])

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setLoading(true)
      setError('')
      const session = await barberLogin({
        email: email.trim(),
        password,
      })
      saveBarberSession(session)
      navigate(location.state?.from || '/barber/bookings', { replace: true })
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
          <span>{t('barberAuth.badge')}</span>
        </div>

        <header className="customer-auth-header">
          <h1>{t('barberAuth.title')}</h1>
          <p>{t('barberAuth.subtitle')}</p>
        </header>

        <form className="customer-auth-form" onSubmit={handleSubmit}>
          <label className="customer-auth-field">
            <span>{t('barberAuth.email')}</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="barber@example.com"
              type="email"
              required
            />
          </label>

          <label className="customer-auth-field">
            <span>{t('barberAuth.password')}</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              type="password"
              required
            />
          </label>

          {error ? <p className="customer-auth-error">{error}</p> : null}

          <button type="submit" className="customer-auth-submit" disabled={loading}>
            {loading ? t('barberAuth.signingIn') : t('barberAuth.continue')}
          </button>
        </form>
      </section>
    </main>
  )
}

export default BarberAuthPage
