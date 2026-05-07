import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  cancelUserBooking,
  getUserBookings,
  getUserTelegramConnect,
  subscribeToBookingEvents,
} from '../lib/api.js'
import { BOOKING_STATUS, normalizeBookingStatus } from '../lib/bookingStatus.js'
import { clearCustomerSession, readCustomerSession } from '../lib/customerSession.js'

function formatDateLabel(dateValue, language) {
  const [year = '', month = '', day = ''] = String(dateValue).split('-')
  return `${year}-${month}-${day}`
}

function mergeBookings(current, incoming) {
  const mergedMap = new Map(current.map((booking) => [booking.id, booking]))

  for (const booking of incoming) {
    mergedMap.set(booking.id, booking)
  }

  return [...mergedMap.values()].sort((left, right) => {
    return right.id - left.id
  })
}

function CustomerBookingsPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [session, setSession] = useState(() => readCustomerSession())
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)
  const [telegramInfo, setTelegramInfo] = useState(null)
  const [telegramLoading, setTelegramLoading] = useState(false)

  useEffect(() => {
    if (!session?.user?.id) {
      navigate('/customer/login', { replace: true, state: { from: '/booking/my-bookings' } })
      return
    }

    let ignore = false

    async function loadBookings() {
      try {
        setLoading(true)
        setError('')
        const { bookings: bookingList } = await getUserBookings(session.user.id)
        if (!ignore) {
          setBookings((current) => mergeBookings(current, bookingList))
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

    loadBookings()

    return () => {
      ignore = true
    }
  }, [navigate, session])

  useEffect(() => {
    if (!session?.user?.id) {
      return undefined
    }

    const unsubscribe = subscribeToBookingEvents({
      onMessage(payload) {
        const booking = payload?.booking
        if (!booking?.id || booking.userId !== session.user.id) {
          return
        }

        setBookings((current) => mergeBookings(current, [booking]))
      },
    })

    return unsubscribe
  }, [session])

  useEffect(() => {
    if (!session?.user?.id) {
      return
    }

    let ignore = false
    async function loadTelegramInfo() {
      try {
        setTelegramLoading(true)
        const info = await getUserTelegramConnect(session.user.id)
        if (!ignore) {
          setTelegramInfo(info)
        }
      } catch {
        if (!ignore) {
          setTelegramInfo(null)
        }
      } finally {
        if (!ignore) {
          setTelegramLoading(false)
        }
      }
    }

    loadTelegramInfo()
    return () => {
      ignore = true
    }
  }, [session])

  useEffect(() => {
    if (!session?.user?.id) {
      return undefined
    }

    let ignore = false

    const intervalId = window.setInterval(async () => {
      try {
        const { bookings: bookingList } = await getUserBookings(session.user.id, { cacheTtlMs: 0 })
        if (!ignore) {
          setBookings((current) => mergeBookings(current, bookingList))
        }
      } catch {
        // Keep current bookings if a background sync fails.
      }
    }, 3000)

    return () => {
      ignore = true
      window.clearInterval(intervalId)
    }
  }, [session])

  function handleSignOut() {
    clearCustomerSession()
    setSession(null)
    navigate('/booking', { replace: true })
  }

  function getStatusLabel(status) {
    const normalizedStatus = normalizeBookingStatus(status)

    if (normalizedStatus === BOOKING_STATUS.COMPLETED) {
      return t('common.completed')
    }

    if (normalizedStatus === BOOKING_STATUS.CANCELLED) {
      return t('common.cancelled')
    }

    return t('common.pending')
  }

  function getStatusHint(status) {
    const normalizedStatus = normalizeBookingStatus(status)

    if (normalizedStatus === BOOKING_STATUS.COMPLETED) {
      return t('customer.completedHint')
    }

    if (normalizedStatus === BOOKING_STATUS.CANCELLED) {
      return t('customer.cancelledHint')
    }

    return t('customer.pendingHint')
  }

  async function handleCancelBooking(bookingId) {
    const confirmed = window.confirm(t('customer.cancelConfirm'))
    if (!confirmed) {
      return
    }

    try {
      setCancellingId(bookingId)
      setError('')
      const { booking: updatedBooking } = await cancelUserBooking(bookingId)
      setBookings((current) => mergeBookings(current, [updatedBooking]))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <main className="customer-bookings-page">
      <section className="customer-bookings-shell">
        <header className="customer-bookings-header">
          <div>
            <span className="customer-bookings-kicker">{t('customer.myCabinet')}</span>
            <h1>{session?.user?.fullName || t('customer.userRole')}</h1>
            <p>{session?.user?.phone}</p>
          </div>
          <button type="button" className="customer-bookings-signout" onClick={handleSignOut}>
            {t('customer.signOut')}
          </button>
        </header>

        <div className="customer-bookings-actions">
          <Link to="/booking" className="customer-bookings-link">
            {t('customer.backToBooking')}
          </Link>
        </div>

        <section className="telegram-connect-card">
          <div className="telegram-connect-header">
            <strong>Telegram ulash</strong>
            <span className={`telegram-connect-state ${telegramInfo?.connected ? 'telegram-connected' : 'telegram-disconnected'}`}>
              {telegramInfo?.connected ? 'Ulangan' : 'Ulanmagan'}
            </span>
          </div>
          <p className="telegram-connect-hint">
            Botga `Start` bossangiz bron holati xabarlari Telegramga keladi.
          </p>
          {telegramInfo?.telegramEnabled && telegramInfo?.deepLink ? (
            <div className="telegram-connect-content">
              <img src={telegramInfo.qrUrl} alt="Telegram ulash QR" className="telegram-connect-qr" />
              <div className="telegram-connect-actions">
                <a
                  className="customer-bookings-link"
                  href={telegramInfo.deepLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  Telegramda ulash
                </a>
                <button
                  type="button"
                  className="admin-bookings-action"
                  onClick={async () => {
                    setTelegramLoading(true)
                    try {
                      const info = await getUserTelegramConnect(session.user.id)
                      setTelegramInfo(info)
                    } finally {
                      setTelegramLoading(false)
                    }
                  }}
                  disabled={telegramLoading}
                >
                  {telegramLoading ? 'Yangilanmoqda...' : 'Link yangilash'}
                </button>
              </div>
            </div>
          ) : (
            <p className="telegram-connect-hint">
              {telegramInfo?.message || 'Telegram bot hali sozlanmagan.'}
            </p>
          )}
        </section>

        {loading ? <div className="customer-bookings-state">{t('customer.loadingBookings')}</div> : null}
        {error ? <div className="customer-bookings-state customer-bookings-state-error">{error}</div> : null}

        {!loading && !error ? (
          <section className="customer-bookings-list">
            {bookings.length ? (
              bookings.map((booking) => (
                <article
                  className={`customer-booking-card ${
                    normalizeBookingStatus(booking.status) === BOOKING_STATUS.PENDING
                      ? ''
                      : ' customer-booking-card-closed'
                  }`}
                  key={booking.id}
                >
                  <div className="customer-booking-card-head">
                    <div>
                      <strong>{booking.barberName}</strong>
                      <p>{booking.clientName}</p>
                    </div>
                    <span className={`status-pill status-${normalizeBookingStatus(booking.status)}`}>
                      {getStatusLabel(booking.status)}
                    </span>
                  </div>
                  <div className="customer-booking-meta">
                    <span>{formatDateLabel(booking.date, i18n.language)}</span>
                    <span>{booking.time}</span>
                  </div>
                  <p className="customer-booking-hint">{getStatusHint(booking.status)}</p>
                  <div className="customer-booking-actions">
                    {normalizeBookingStatus(booking.status) === BOOKING_STATUS.PENDING ? (
                      <>
                        <button
                          type="button"
                          className="admin-bookings-action admin-bookings-action-cancel"
                          disabled={cancellingId === booking.id}
                          onClick={() => handleCancelBooking(booking.id)}
                        >
                          {cancellingId === booking.id ? t('customer.cancelling') : t('customer.cancelBooking')}
                        </button>
                        <Link to={`/booking/${booking.barberId}`} className="customer-bookings-link">
                          {t('customer.rebook')}
                        </Link>
                      </>
                    ) : null}
                  </div>
                </article>
              ))
            ) : (
              <div className="customer-bookings-state">{t('customer.noBookings')}</div>
            )}
          </section>
        ) : null}
      </section>
    </main>
  )
}

export default CustomerBookingsPage
