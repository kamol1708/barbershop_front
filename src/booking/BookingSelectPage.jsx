import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { createBooking, getBarber, getBarberSlots } from '../lib/api.js'
import { readCustomerSession } from '../lib/customerSession.js'
import { useTheme } from '../lib/theme.js'
import kamolJamolLuxImage from '../assets/download-card.jpg'
import defaultBarberImage from '../assets/hero.png'

const BARBER_OVERRIDES = {
  'kabir-bukhara': {
    name: 'Kabir',
    imageUrl:
      'https://images.pexels.com/photos/18483772/pexels-photo-18483772.jpeg?cs=srgb&dl=pexels-marceloverfe-18483772.jpg&fm=jpg',
  },
  kabir: {
    name: 'babrerUz',
  },
}

function ArrowLeftIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15 5l-7 7l7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronIcon({ direction = 'right' }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={direction === 'left' ? 'M14.5 6l-6 6l6 6' : 'M9.5 6l6 6l-6 6'}
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ThemeToggleInline() {
  const { theme, setTheme } = useTheme()

  return (
    <button
      type="button"
      className="theme-toggle theme-toggle-inline"
      onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
      aria-label={theme === 'dark' ? 'Kunduzgi rejimga o‘tish' : 'Tungi rejimga o‘tish'}
      title={theme === 'dark' ? 'Kunduzgi rejim' : 'Tungi rejim'}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        {theme === 'dark' ? '☀' : '☾'}
      </span>
      <span className="theme-toggle-label">{theme === 'dark' ? 'Kunduzgi' : 'Tungi'}</span>
    </button>
  )
}

function formatUzbekDayLabel(dateKey, formatOptions) {
  if (!dateKey) {
    return ''
  }

  return new Intl.DateTimeFormat('uz-UZ', formatOptions).format(new Date(`${dateKey}T12:00:00`))
}

const localImageBySlug = {
  'kamol-jamol-mustaqillik-13': kamolJamolLuxImage,
  'kamol-jamol-rohat-21': kamolJamolLuxImage,
  'kai-thompson': defaultBarberImage,
  'marcus-rivera': defaultBarberImage,
  'hasan-husan-bukhara': defaultBarberImage,
  'kabir-bukhara': defaultBarberImage,
  'test-barber-upload': defaultBarberImage,
  'kamol-mamurov': defaultBarberImage,
  burger: defaultBarberImage,
}

function getBookingBarberImage(barber) {
  if (!barber) {
    return null
  }

  if (barber.id && BARBER_OVERRIDES[barber.id]?.imageUrl) {
    return BARBER_OVERRIDES[barber.id].imageUrl
  }

  if (
    barber.id &&
    localImageBySlug[barber.id] &&
    (barber.id === 'kamol-jamol-mustaqillik-13' || barber.id === 'kamol-jamol-rohat-21')
  ) {
    return localImageBySlug[barber.id]
  }

  if (barber.imageUrl?.startsWith('http://') || barber.imageUrl?.startsWith('https://')) {
    return barber.imageUrl
  }

  if (barber.imageUrl) {
    const origin = import.meta.env.VITE_API_ORIGIN || 'http://127.0.0.1:8000'
    return `${origin}${barber.imageUrl}`
  }

  if (barber.id && localImageBySlug[barber.id]) {
    return localImageBySlug[barber.id]
  }

  return null
}

function getDisplayBarberName(barber) {
  return BARBER_OVERRIDES[barber?.id]?.name || barber?.name || ''
}

function getFirstDayWithVisibleSlots(slotDays) {
  return slotDays.find((day) => day.slots.length > 0)?.key || slotDays[0]?.key || ''
}

function BookingSelectPage() {
  const { t } = useTranslation()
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

        if (ignore) {
          return
        }

        setBarber(barberData)
        setDays(slotDays)
        setSelectedDate(getFirstDayWithVisibleSlots(slotDays))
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

  const activeDayIndex = useMemo(
    () => days.findIndex((day) => day.key === selectedDate),
    [days, selectedDate],
  )

  const activeDay = activeDayIndex >= 0 ? days[activeDayIndex] : null
  const selectedSlotState = activeDay?.slots.find((slot) => slot.time === selectedTime)
  const barberImage = getBookingBarberImage(barber)
  const activeDayTitle = activeDayIndex === 0
    ? t('common.today')
    : formatUzbekDayLabel(selectedDate, { weekday: 'long' })
  const activeDayFullLabel = formatUzbekDayLabel(selectedDate, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  function selectDayByOffset(offset) {
    if (!days.length) {
      return
    }

    const nextIndex = activeDayIndex + offset
    if (nextIndex < 0 || nextIndex >= days.length) {
      return
    }

    setSelectedDate(days[nextIndex].key)
    setSelectedTime('')
    setError('')
    setSuccess('')
  }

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
      if (!currentUser) {
        setClientName('')
        setPhone('')
      }
      setSelectedTime('')

      const { days: updatedDays } = await getBarberSlots(barberId)
      setDays(updatedDays)
      setSelectedDate((current) => {
        const matchingDay = updatedDays.find((day) => day.key === current && day.slots.length > 0)
        return matchingDay?.key || getFirstDayWithVisibleSlots(updatedDays)
      })
    } catch (requestError) {
      if (requestError.message === 'Selected time has already passed') {
        setError(t('booking.pastTimeBlocked'))
      } else if (requestError.message === 'Selected time is no longer available') {
        setError(t('booking.slotJustBooked'))
      } else {
        setError(requestError.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="booking-time-page">
      <section className="booking-time-shell">
        {loading ? (
          <div className="booking-time-state">{t('booking.loadingDetails')}</div>
        ) : error && !barber ? (
          <div className="booking-time-state booking-time-state-error">{error}</div>
        ) : (
          <>
            <header className="booking-time-header">
              <div className="booking-time-header-main">
                <Link to="/booking" className="booking-time-back" aria-label={t('booking.backToBarbers')}>
                  <ArrowLeftIcon />
                </Link>

                <div className="booking-time-heading">
                  <h1>{t('booking.selectTime')}</h1>
                  <p>{barber?.name}</p>
                </div>
              </div>

              <ThemeToggleInline />
            </header>

            <section className="booking-time-card">
              {barberImage ? (
                <img
                  src={barberImage}
                  alt={barber?.name}
                  className="booking-time-card-image"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className={`booking-time-avatar booking-time-avatar-${barber?.accent || 'graphite'}`} aria-hidden="true">
                  <span>{barber?.initials || barber?.name?.charAt(0)}</span>
                </div>
              )}

              <div className="booking-time-card-copy">
                <strong>{getDisplayBarberName(barber)}</strong>
                <span>{barber?.specialty}</span>
              </div>
            </section>

            <section className="booking-day-switcher">
              <button
                type="button"
                className="booking-day-arrow"
                onClick={() => selectDayByOffset(-1)}
                disabled={activeDayIndex <= 0}
                aria-label={t('booking.previousDay')}
              >
                <ChevronIcon direction="left" />
              </button>

              <div className="booking-day-center">
                <strong>{activeDayTitle}</strong>
                <span>{activeDayFullLabel}</span>
              </div>

              <button
                type="button"
                className="booking-day-arrow"
                onClick={() => selectDayByOffset(1)}
                disabled={activeDayIndex === -1 || activeDayIndex >= days.length - 1}
                aria-label={t('booking.nextDay')}
              >
                <ChevronIcon />
              </button>
            </section>

            <section className="booking-time-section">
              <div className="booking-time-label">{t('booking.availableTimes')}</div>

              <div className="booking-time-grid">
                {activeDay?.slots.map((slot) => {
                  const slotState = !slot.available ? 'booked' : selectedTime === slot.time ? 'selected' : 'available'

                  return (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.available}
                      className={`booking-time-slot booking-time-slot-${slotState}`}
                      onClick={() => {
                        setSelectedTime(slot.time)
                        setError('')
                        setSuccess('')
                      }}
                    >
                      <span className="booking-time-slot-time">{slot.time}</span>
                      <span className="booking-time-slot-state">
                        {!slot.available
                          ? t('booking.booked')
                          : selectedTime === slot.time
                            ? t('booking.selected')
                            : t('booking.available')}
                      </span>
                    </button>
                    )
                })}
              </div>

              {!activeDay?.slots.length ? (
                <p className="booking-time-feedback booking-time-feedback-muted">
                  {t('booking.noVisibleSlots')}
                </p>
              ) : null}

              <div className="booking-time-legend">
                <span><i className="booking-time-dot booking-time-dot-selected" />{t('booking.selected')}</span>
                <span><i className="booking-time-dot booking-time-dot-available" />{t('booking.available')}</span>
                <span><i className="booking-time-dot booking-time-dot-booked" />{t('booking.booked')}</span>
              </div>
            </section>

            <form className="booking-details-panel" onSubmit={handleSubmit}>
              {currentUser ? (
                <div className="booking-user-summary">
                  <strong>{currentUser.fullName}</strong>
                  <span>{currentUser.phone}</span>
                  <Link to="/booking/my-bookings">{t('booking.viewMyBookings')}</Link>
                </div>
              ) : (
                <div className="booking-details-grid">
                  <label className="booking-details-field">
                    <span>{t('booking.yourName')}</span>
                    <input
                      value={clientName}
                      onChange={(event) => setClientName(event.target.value)}
                      placeholder="James Carter"
                    />
                  </label>

                  <label className="booking-details-field">
                    <span>{t('booking.phoneNumber')}</span>
                    <input
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="+998 90 123 45 67"
                    />
                  </label>
                  <Link to="/customer/login" className="booking-time-admin-link">
                    {t('booking.loginForFasterBooking')}
                  </Link>
                </div>
              )}

              {selectedTime ? (
                <p className="booking-selected-summary">
                  {t('booking.selectedSummary', { time: selectedTime, date: activeDayFullLabel })}
                </p>
              ) : (
                <p className="booking-selected-summary booking-selected-summary-muted">
                  {t('booking.selectTimeToContinue')}
                </p>
              )}

              {selectedSlotState && !selectedSlotState.available ? (
                <p className="booking-time-feedback booking-time-feedback-error">{t('booking.slotJustBooked')}</p>
              ) : null}
              {error ? <p className="booking-time-feedback booking-time-feedback-error">{error}</p> : null}
              {success ? <p className="booking-time-feedback booking-time-feedback-success">{success}</p> : null}

              <div className="booking-time-actions">
                <button type="submit" className="booking-time-confirm" disabled={submitting || !selectedTime}>
                  {submitting ? t('booking.bookingNow') : selectedTime ? t('booking.confirmBooking') : t('booking.selectSlot')}
                </button>
              </div>
            </form>
          </>
        )}
      </section>
    </main>
  )
}

export default BookingSelectPage
