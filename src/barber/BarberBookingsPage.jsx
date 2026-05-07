import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  getBarberBookings,
  getBarberTelegramConnect,
  sendBarberTelegramPromotion,
  subscribeToBookingEvents,
  updateBookingStatus,
} from '../lib/api.js'
import { clearBarberSession, readBarberSession } from '../lib/barberSession.js'
import { BOOKING_STATUS, isPendingBookingStatus, normalizeBookingStatus } from '../lib/bookingStatus.js'

function isPendingBooking(booking) {
  return isPendingBookingStatus(booking.status)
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

function BarberBookingsPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [session, setSession] = useState(() => readBarberSession())
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [bulkUpdatingStatus, setBulkUpdatingStatus] = useState(null)
  const [telegramInfo, setTelegramInfo] = useState(null)
  const [telegramLoading, setTelegramLoading] = useState(false)
  const [promoTitle, setPromoTitle] = useState('')
  const [promoMessage, setPromoMessage] = useState('')
  const [promoSending, setPromoSending] = useState(false)
  const [promoResult, setPromoResult] = useState('')

  useEffect(() => {
    if (!session?.user?.id) {
      navigate('/barber/login', { replace: true, state: { from: '/barber/bookings' } })
      return
    }

    let ignore = false

    async function loadBookings() {
      try {
        setLoading(true)
        setError('')
        const { bookings: bookingList } = await getBarberBookings(session.user.id)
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
        if (!booking?.id || booking.barberId !== session.user.id) {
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
        const info = await getBarberTelegramConnect(session.user.id)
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
        const { bookings: bookingList } = await getBarberBookings(session.user.id, { cacheTtlMs: 0 })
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

  const summary = useMemo(() => {
    const total = bookings.length
    const pending = bookings.filter((booking) => normalizeBookingStatus(booking.status) === BOOKING_STATUS.PENDING).length
    const completed = bookings.filter((booking) => normalizeBookingStatus(booking.status) === BOOKING_STATUS.COMPLETED).length
    const cancelled = bookings.filter((booking) => normalizeBookingStatus(booking.status) === BOOKING_STATUS.CANCELLED).length
    return { total, pending, completed, cancelled }
  }, [bookings])

  const bulkCompletableBookings = useMemo(
    () => bookings.filter(isPendingBooking),
    [bookings],
  )

  const bulkCancellableBookings = useMemo(
    () => bookings.filter(isPendingBooking),
    [bookings],
  )

  function handleSignOut() {
    clearBarberSession()
    setSession(null)
    navigate('/barber/login', { replace: true })
  }

  function getStatusLabel(status) {
    if (normalizeBookingStatus(status) === BOOKING_STATUS.COMPLETED) {
      return t('common.completed')
    }
    if (normalizeBookingStatus(status) === BOOKING_STATUS.CANCELLED) {
      return t('common.cancelled')
    }
    return t('common.pending')
  }

  function formatDateLabel(dateValue) {
    const [year = '', month = '', day = ''] = String(dateValue).split('-')
    return `${year}-${month}-${day}`
  }

  async function handleStatusChange(bookingId, status) {
    try {
      setUpdatingId(bookingId)
      setError('')
      const { booking: updatedBooking } = await updateBookingStatus(bookingId, status)
      setBookings((current) =>
        current.map((item) => (item.id === bookingId ? updatedBooking : item)),
      )
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleBulkStatusChange(status) {
    const targetBookings =
      status === BOOKING_STATUS.COMPLETED ? bulkCompletableBookings : bulkCancellableBookings

    if (!targetBookings.length) {
      return
    }

    const confirmed = window.confirm(
      status === BOOKING_STATUS.COMPLETED
        ? t('adminBookings.bulkCompleteConfirm', { count: targetBookings.length })
        : t('adminBookings.bulkCancelConfirm', { count: targetBookings.length }),
    )

    if (!confirmed) {
      return
    }

    try {
      setBulkUpdatingStatus(status)
      setError('')

      const updatedBookings = await Promise.all(
        targetBookings.map(async (booking) => {
          const { booking: updatedBooking } = await updateBookingStatus(booking.id, status)
          return updatedBooking
        }),
      )

      const updatedMap = new Map(updatedBookings.map((booking) => [booking.id, booking]))
      setBookings((current) => current.map((booking) => updatedMap.get(booking.id) || booking))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBulkUpdatingStatus(null)
    }
  }

  async function handleSendPromotion(event) {
    event.preventDefault()
    if (!promoTitle.trim() || !promoMessage.trim()) {
      setPromoResult('Sarlavha va matnni to‘ldiring.')
      return
    }
    try {
      setPromoSending(true)
      setPromoResult('')
      const result = await sendBarberTelegramPromotion(session.user.id, {
        title: promoTitle.trim(),
        message: promoMessage.trim(),
      })
      setPromoResult(`Yuborildi: ${result.sentCount}/${result.recipientsCount} ta qabul qiluvchi`)
      setPromoTitle('')
      setPromoMessage('')
    } catch (requestError) {
      setPromoResult(requestError.message)
    } finally {
      setPromoSending(false)
    }
  }

  return (
    <main className="customer-bookings-page">
      <section className="customer-bookings-shell barber-bookings-shell">
        <header className="customer-bookings-header barber-simple-header">
          <div className="barber-simple-header-copy">
            <span className="customer-bookings-kicker">{t('barberAuth.badge')}</span>
            <h1>{session?.user?.name || t('booking.barberLogin')}</h1>
            <p>{session?.user?.email}</p>
          </div>
          <button type="button" className="customer-bookings-signout" onClick={handleSignOut}>
            {t('customer.signOut')}
          </button>
        </header>

        <div className="customer-bookings-actions barber-simple-actions">
          <div className="admin-bookings-bulk-actions">
            <button
              type="button"
              className="admin-bookings-action admin-bookings-action-complete"
              disabled={!bulkCompletableBookings.length || Boolean(bulkUpdatingStatus) || updatingId !== null}
              onClick={() => handleBulkStatusChange(BOOKING_STATUS.COMPLETED)}
            >
              {bulkUpdatingStatus === BOOKING_STATUS.COMPLETED ? t('adminBookings.bulkCompleting') : t('adminBookings.bulkComplete')}
            </button>
            <button
              type="button"
              className="admin-bookings-action admin-bookings-action-cancel"
              disabled={!bulkCancellableBookings.length || Boolean(bulkUpdatingStatus) || updatingId !== null}
              onClick={() => handleBulkStatusChange(BOOKING_STATUS.CANCELLED)}
            >
              {bulkUpdatingStatus === BOOKING_STATUS.CANCELLED ? t('adminBookings.bulkCancelling') : t('adminBookings.bulkCancel')}
            </button>
          </div>
        </div>

        <section className="telegram-connect-card">
          <div className="telegram-connect-header">
            <strong>Telegram bot holati</strong>
            <span className={`telegram-connect-state ${telegramInfo?.connected ? 'telegram-connected' : 'telegram-disconnected'}`}>
              {telegramInfo?.connected ? 'Ulangan' : 'Ulanmagan'}
            </span>
          </div>
          <p className="telegram-connect-hint">
            Yangi bron yaratilganda shu barberga Telegram xabar yuboriladi.
          </p>
          <div className="telegram-metrics">
            <article>
              <span>Qabul qiluvchilar</span>
              <strong>{telegramInfo?.recipientsCount ?? 0}</strong>
            </article>
            <article>
              <span>Realtime bron</span>
              <strong>Ishlayapti</strong>
            </article>
          </div>
          {telegramInfo?.telegramEnabled && telegramInfo?.deepLink ? (
            <div className="telegram-connect-content">
              <img src={telegramInfo.qrUrl} alt="Telegram ulash QR" className="telegram-connect-qr" />
              <div className="telegram-connect-actions">
                <a className="customer-bookings-link" href={telegramInfo.deepLink} target="_blank" rel="noreferrer">
                  Telegramda ulash
                </a>
                <button
                  type="button"
                  className="admin-bookings-action"
                  onClick={async () => {
                    setTelegramLoading(true)
                    try {
                      const info = await getBarberTelegramConnect(session.user.id)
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
            <p className="telegram-connect-hint">{telegramInfo?.message || 'Telegram bot hali sozlanmagan.'}</p>
          )}
        </section>

        <section className="telegram-promo-card">
          <span className="customer-bookings-kicker">Qo'shimcha xabar</span>
          <h3>Telegramga qo'lda xabar yuborish</h3>
          <p>
            Aksiya matnini yuboring. U shu barberga oldin bron qilgan va Telegram ulagan mijozlarga boradi.
          </p>
          <form className="telegram-promo-form" onSubmit={handleSendPromotion}>
            <input
              value={promoTitle}
              onChange={(event) => setPromoTitle(event.target.value)}
              placeholder="Sarlavha, masalan: Juma aksiyasi"
              maxLength={120}
            />
            <textarea
              value={promoMessage}
              onChange={(event) => setPromoMessage(event.target.value)}
              placeholder="Aksiya matnini yozing..."
              maxLength={600}
              rows={4}
            />
            <div className="telegram-promo-footer">
              <span>{promoMessage.length}/600</span>
              <button type="submit" className="admin-bookings-action admin-bookings-action-complete" disabled={promoSending}>
                {promoSending ? 'Yuborilmoqda...' : 'Telegramga yuborish'}
              </button>
            </div>
            {promoResult ? <p className="telegram-promo-result">{promoResult}</p> : null}
          </form>
        </section>

        <section className="admin-bookings-summary barber-simple-summary">
          <article className="admin-bookings-stat">
            <strong>{summary.total}</strong>
            <span>{t('adminBookings.total')}</span>
          </article>
          <article className="admin-bookings-stat">
            <strong>{summary.pending}</strong>
            <span>{t('adminBookings.pending')}</span>
          </article>
          <article className="admin-bookings-stat">
            <strong>{summary.completed}</strong>
            <span>{t('adminBookings.completed')}</span>
          </article>
          <article className="admin-bookings-stat">
            <strong>{summary.cancelled}</strong>
            <span>{t('adminBookings.cancelled')}</span>
          </article>
        </section>

        {loading ? <div className="customer-bookings-state">{t('adminBookings.loading')}</div> : null}
        {error ? <div className="customer-bookings-state customer-bookings-state-error">{error}</div> : null}

        {!loading && !error ? (
          bookings.length ? (
            <div className="table-wrap admin-bookings-table">
              <table>
                <thead>
                  <tr>
                    <th>{t('dashboard.client')}</th>
                    <th>{t('dashboard.dateTime')}</th>
                    <th>{t('dashboard.status')}</th>
                    <th>{t('adminBookings.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <strong>{booking.clientName}</strong>
                        <span>{booking.phone}</span>
                      </td>
                      <td>
                        <strong>{booking.time}</strong>
                        <span>{formatDateLabel(booking.date)}</span>
                      </td>
                      <td>
                        <span className={`status-pill status-${booking.status}`}>
                          {getStatusLabel(booking.status)}
                        </span>
                      </td>
                      <td>
                        <div className="admin-bookings-actions">
                          {isPendingBooking(booking) ? (
                            <>
                              <button
                                type="button"
                                className="admin-bookings-action admin-bookings-action-complete"
                                disabled={updatingId === booking.id}
                                onClick={() => handleStatusChange(booking.id, BOOKING_STATUS.COMPLETED)}
                              >
                                {t('adminBookings.markCompleted')}
                              </button>
                              <button
                                type="button"
                                className="admin-bookings-action admin-bookings-action-cancel"
                                disabled={updatingId === booking.id}
                                onClick={() => handleStatusChange(booking.id, BOOKING_STATUS.CANCELLED)}
                              >
                                {t('adminBookings.markCancelled')}
                              </button>
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="customer-bookings-state">{t('adminBookings.empty')}</div>
          )
        ) : null}
      </section>
    </main>
  )
}

export default BarberBookingsPage
