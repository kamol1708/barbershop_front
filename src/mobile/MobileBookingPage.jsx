import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import kamolJamolImage from '../assets/download-card.jpg'
import { createBooking, getBarber, getBarberSlots } from '../lib/api.js'
import { readCustomerSession } from '../lib/customerSession.js'
import MobileNav from './MobileNav.jsx'
import './mobile.css'

const localImageBySlug = {
  'kamol-jamol-mustaqillik-13': kamolJamolImage,
  'kamol-jamol-rohat-21': kamolJamolImage,
}

function getImageUrl(barber) {
  if (!barber) {
    return null
  }

  if (localImageBySlug[barber.id]) {
    return localImageBySlug[barber.id]
  }

  if (barber.imageUrl?.startsWith('http://') || barber.imageUrl?.startsWith('https://')) {
    return barber.imageUrl
  }

  if (barber.imageUrl) {
    const origin = import.meta.env.VITE_API_ORIGIN || 'http://127.0.0.1:8000'
    return `${origin}${barber.imageUrl}`
  }

  return null
}

function getFirstDayWithVisibleSlots(slotDays) {
  return slotDays.find((day) => day.slots.length > 0)?.key || slotDays[0]?.key || ''
}

function MobileBookingPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { barberId } = useParams()
  const [barber, setBarber] = useState(null)
  const [days, setDays] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [clientName, setClientName] = useState('')
  const [phone, setPhone] = useState('')
  const [currentUser, setCurrentUser] = useState(() => readCustomerSession()?.user ?? null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const session = readCustomerSession()
    if (session?.user) {
      setCurrentUser(session.user)
    }

    let ignore = false

    async function loadPage() {
      try {
        setLoading(true)
        setError('')
        const [{ barber: barberData }, { days: slotDays }] = await Promise.all([
          getBarber(barberId),
          getBarberSlots(barberId),
        ])
        if (!ignore) {
          setBarber(barberData)
          setDays(slotDays)
          setSelectedDate(getFirstDayWithVisibleSlots(slotDays))
        }
      } catch (requestError) {
        if (!ignore) {
          setError(requestError.message)
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadPage()

    return () => {
      ignore = true
    }
  }, [barberId])

  const activeDay = useMemo(
    () => days.find((day) => day.key === selectedDate) || null,
    [days, selectedDate],
  )

  async function handleSubmit(event) {
    event.preventDefault()

    if (!selectedDate || !selectedTime || (!currentUser && (!clientName.trim() || !phone.trim()))) {
      setError(t('booking.fillDetailsError'))
      return
    }

    try {
      setSubmitting(true)
      setError('')
      setSuccess('')
      const { booking } = await createBooking({
        barberId,
        userId: currentUser?.id,
        date: selectedDate,
        time: selectedTime,
        clientName: currentUser ? undefined : clientName.trim(),
        phone: currentUser ? undefined : phone.trim(),
      })
      setSuccess(t('booking.bookedSuccess', { time: booking.time, date: booking.date }))
      setSelectedTime('')
      const { days: updatedDays } = await getBarberSlots(barberId)
      setDays(updatedDays)
      setSelectedDate(getFirstDayWithVisibleSlots(updatedDays))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="mobile-app-shell">
      <section className="mobile-app-screen mobile-app-screen-detail">
        <header className="mobile-detail-header">
          <button type="button" className="mobile-detail-back" onClick={() => navigate('/mobile')}>
            {t('booking.backToBarbers')}
          </button>
          <Link to="/booking" className="mobile-app-web-link">
            Web
          </Link>
        </header>

        {loading ? <div className="mobile-app-state">{t('booking.loadingDetails')}</div> : null}
        {error && !barber ? <div className="mobile-app-state mobile-app-state-error">{error}</div> : null}

        {!loading && barber ? (
          <>
            <section className="mobile-detail-card">
              {getImageUrl(barber) ? <img src={getImageUrl(barber)} alt={barber.name} className="mobile-detail-image" /> : null}
              <div className="mobile-detail-copy">
                <h1>{barber.name}</h1>
                <p>{barber.specialty}</p>
              </div>
            </section>

            <section className="mobile-detail-days">
              {days.map((day) => (
                <button
                  type="button"
                  key={day.key}
                  className={`mobile-detail-day${selectedDate === day.key ? ' mobile-detail-day-active' : ''}`}
                  onClick={() => {
                    setSelectedDate(day.key)
                    setSelectedTime('')
                    setError('')
                    setSuccess('')
                  }}
                >
                  <strong>{day.dayName}</strong>
                  <span>{day.monthDay}</span>
                </button>
              ))}
            </section>

            <section className="mobile-detail-slots">
              {(activeDay?.slots || []).map((slot) => (
                <button
                  type="button"
                  key={slot.time}
                  className={`mobile-detail-slot${selectedTime === slot.time ? ' mobile-detail-slot-active' : ''}${slot.available ? '' : ' mobile-detail-slot-disabled'}`}
                  disabled={!slot.available}
                  onClick={() => setSelectedTime(slot.time)}
                >
                  {slot.time}
                </button>
              ))}
            </section>

            <form className="mobile-detail-form" onSubmit={handleSubmit}>
              {!currentUser ? (
                <>
                  <label className="mobile-auth-field">
                    <span>{t('booking.yourName')}</span>
                    <input value={clientName} onChange={(event) => setClientName(event.target.value)} required />
                  </label>
                  <label className="mobile-auth-field">
                    <span>{t('booking.phoneNumber')}</span>
                    <input value={phone} onChange={(event) => setPhone(event.target.value)} required />
                  </label>
                </>
              ) : (
                <div className="mobile-detail-user">
                  <strong>{currentUser.fullName}</strong>
                  <span>{currentUser.phone}</span>
                </div>
              )}

              {error ? <p className="mobile-auth-error">{error}</p> : null}
              {success ? <p className="mobile-detail-success">{success}</p> : null}

              <button type="submit" className="mobile-auth-submit" disabled={submitting}>
                {submitting ? t('booking.bookingNow') : t('booking.confirmBooking')}
              </button>
            </form>
          </>
        ) : null}

        <MobileNav />
      </section>
    </main>
  )
}

export default MobileBookingPage
