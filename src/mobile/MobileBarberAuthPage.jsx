import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { barberLogin } from '../lib/api.js'
import { readBarberSession, saveBarberSession } from '../lib/barberSession.js'
import MobileNav from './MobileNav.jsx'
import './mobile.css'

function MobileBarberAuthPage() {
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
      navigate('/mobile', { replace: true })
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
          <p>{t('mobile.barber')}</p>
          <h1>{t('barberAuth.title')}</h1>
          <span>{t('barberAuth.subtitle')}</span>
        </header>

        <form className="mobile-auth-form" onSubmit={handleSubmit}>
          <label className="mobile-auth-field">
            <span>{t('barberAuth.email')}</span>
            <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="barber@example.com" type="email" required />
          </label>
          <label className="mobile-auth-field">
            <span>{t('barberAuth.password')}</span>
            <input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" type="password" required />
          </label>
          {error ? <p className="mobile-auth-error">{error}</p> : null}
          <button type="submit" className="mobile-auth-submit" disabled={loading}>
            {loading ? t('barberAuth.signingIn') : t('barberAuth.continue')}
          </button>
        </form>

        <div className="mobile-auth-footer">
          <Link to="/mobile">{t('barberAuth.backToBooking')}</Link>
        </div>

        <MobileNav />
      </section>
    </main>
  )
}

export default MobileBarberAuthPage
