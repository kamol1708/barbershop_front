import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AdminLayout from '../admin/AdminLayout.jsx'
import { getBookings, subscribeToBookingEvents, updateBookingStatus } from '../lib/api.js'
import { BOOKING_STATUS, isPendingBookingStatus, normalizeBookingStatus } from '../lib/bookingStatus.js'

function BookingStatusButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      className={`admin-bookings-filter${active ? ' admin-bookings-filter-active' : ''}`}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

function formatDateLabel(dateValue, locale) {
  const [year = '', month = '', day = ''] = String(dateValue).split('-')
  return `${year}-${month}-${day}`
}

function isPendingBooking(booking) {
  return isPendingBookingStatus(booking.status)
}

function mergeBookings(current, incoming) {
  const mergedMap = new Map(current.map((booking) => [booking.id, booking]))

  for (const booking of incoming) {
    mergedMap.set(booking.id, booking)
  }

  return [...mergedMap.values()].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  )
}

function AdminBookingsPage() {
  const { t, i18n } = useTranslation()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [bulkUpdatingStatus, setBulkUpdatingStatus] = useState(null)
  const [liveStatus, setLiveStatus] = useState('connecting')

  useEffect(() => {
    let ignore = false

    async function loadBookings() {
      try {
        setLoading(true)
        setError('')
        const { bookings: bookingList } = await getBookings()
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
  }, [])

  useEffect(() => {
    let ignore = false

    const intervalId = window.setInterval(async () => {
      try {
        const { bookings: bookingList } = await getBookings({ cacheTtlMs: 0 })
        if (!ignore) {
          setBookings((current) => mergeBookings(current, bookingList))
        }
      } catch {
        // Keep the current list if a background sync attempt fails.
      }
    }, 3000)

    return () => {
      ignore = true
      window.clearInterval(intervalId)
    }
  }, [])

  useEffect(() => {
    const unsubscribe = subscribeToBookingEvents({
      onStatusChange(status) {
        setLiveStatus(status)
      },
      onMessage(payload) {
        if (!payload?.booking?.id) {
          return
        }

        setBookings((current) => {
          return mergeBookings(current, [payload.booking])
        })
      },
    })

    return unsubscribe
  }, [])

  const visibleBookings = useMemo(() => {
    const query = search.trim().toLowerCase()

    return bookings.filter((booking) => {
      const matchesStatus = statusFilter === 'all' ? true : normalizeBookingStatus(booking.status) === statusFilter
      const matchesQuery = query
        ? [
            booking.clientName,
            booking.phone,
            booking.barberName,
            booking.barberId,
          ]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(query))
        : true

      return matchesStatus && matchesQuery
    })
  }, [bookings, search, statusFilter])

  const summary = useMemo(() => {
    const total = bookings.length
    const pending = bookings.filter((booking) => normalizeBookingStatus(booking.status) === BOOKING_STATUS.PENDING).length
    const completed = bookings.filter((booking) => normalizeBookingStatus(booking.status) === BOOKING_STATUS.COMPLETED).length
    const cancelled = bookings.filter((booking) => normalizeBookingStatus(booking.status) === BOOKING_STATUS.CANCELLED).length
    return { total, pending, completed, cancelled }
  }, [bookings])

  function getStatusLabel(status) {
    if (normalizeBookingStatus(status) === BOOKING_STATUS.COMPLETED) {
      return t('common.completed')
    }
    if (normalizeBookingStatus(status) === BOOKING_STATUS.CANCELLED) {
      return t('common.cancelled')
    }
    return t('common.pending')
  }

  const bulkCompletableBookings = useMemo(
    () => visibleBookings.filter(isPendingBooking),
    [visibleBookings],
  )

  const bulkCancellableBookings = useMemo(
    () => visibleBookings.filter(isPendingBooking),
    [visibleBookings],
  )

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

  return (
    <AdminLayout>
      <header className="dashboard-header admin-bookings-header">
        <div>
          <h1>{t('adminBookings.title')}</h1>
          <p>{t('adminBookings.subtitle')}</p>
          <p className="admin-bookings-live-indicator">
            Live: {liveStatus === 'connected' ? 'ulangan' : liveStatus === 'connecting' ? 'ulanmoqda' : 'uzilgan'}
          </p>
        </div>
      </header>

      <section className="admin-bookings-summary">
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

      <section className="panel admin-bookings-panel">
        <div className="admin-bookings-toolbar">
          <div className="admin-bookings-filters">
            <BookingStatusButton active={statusFilter === 'all'} onClick={() => setStatusFilter('all')}>
              {t('adminBookings.all')}
            </BookingStatusButton>
            <BookingStatusButton active={statusFilter === BOOKING_STATUS.PENDING} onClick={() => setStatusFilter(BOOKING_STATUS.PENDING)}>
              {t('adminBookings.pending')}
            </BookingStatusButton>
            <BookingStatusButton active={statusFilter === BOOKING_STATUS.COMPLETED} onClick={() => setStatusFilter(BOOKING_STATUS.COMPLETED)}>
              {t('adminBookings.completed')}
            </BookingStatusButton>
            <BookingStatusButton active={statusFilter === BOOKING_STATUS.CANCELLED} onClick={() => setStatusFilter(BOOKING_STATUS.CANCELLED)}>
              {t('adminBookings.cancelled')}
            </BookingStatusButton>
          </div>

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

          <input
            type="search"
            className="admin-bookings-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('adminBookings.searchPlaceholder')}
          />
        </div>

        {loading ? <p className="admin-bookings-state">{t('adminBookings.loading')}</p> : null}
        {error ? <p className="admin-bookings-state admin-bookings-state-error">{error}</p> : null}

        {!loading && !error ? (
          visibleBookings.length ? (
            <div className="table-wrap admin-bookings-table">
              <table>
                <thead>
                  <tr>
                    <th>{t('dashboard.client')}</th>
                    <th>{t('dashboard.barber')}</th>
                    <th>{t('dashboard.dateTime')}</th>
                    <th>{t('dashboard.status')}</th>
                    <th>{t('adminBookings.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <strong>{booking.clientName}</strong>
                        <span>{booking.phone}</span>
                      </td>
                      <td>
                        <strong>{booking.barberName}</strong>
                        <span>@{booking.barberId}</span>
                      </td>
                      <td>
                        <strong>{booking.time}</strong>
                        <span>{formatDateLabel(booking.date, i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ')}</span>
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
            <p className="admin-bookings-state">{t('adminBookings.empty')}</p>
          )
        ) : null}
      </section>
    </AdminLayout>
  )
}

export default AdminBookingsPage
