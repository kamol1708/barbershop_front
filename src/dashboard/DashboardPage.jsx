import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import AdminLayout from '../admin/AdminLayout.jsx'

function BrandIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

function CalendarIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 3v3M17 3v3M4 9h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ArrowTrendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 17L17 7M10 7h7v7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 12.5l2.5 2.5L16 9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const recentBookings = [
  {
    client: 'James Carter',
    phone: '555-0101',
    barber: 'Marcus',
    time: '9:00 AM',
    date: '2026-04-27',
    status: 'completed',
    id: '#SEED01',
  },
  {
    client: 'Olivia Smith',
    phone: '555-0144',
    barber: 'Kai',
    time: '10:30 AM',
    date: '2026-04-27',
    status: 'pending',
    id: '#SEED02',
  },
  {
    client: 'Daniel Lee',
    phone: '555-0178',
    barber: 'Marcus',
    time: '11:45 AM',
    date: '2026-04-27',
    status: 'completed',
    id: '#SEED03',
  },
]

function DashboardPage() {
  const { t } = useTranslation()

  return (
    <AdminLayout>
        <header className="dashboard-header">
          <div>
            <h1>{t('dashboard.title')}</h1>
            <p>{t('dashboard.subtitle')}</p>
          </div>
        </header>

        <section className="stats-grid">
          <article className="stat-card stat-card-dark">
            <div className="stat-top">
              <CalendarIcon />
              <ArrowTrendIcon />
            </div>
            <strong>10</strong>
            <p>{t('dashboard.totalBookings')}</p>
            <span>{t('dashboard.totalToday', { count: 10 })}</span>
          </article>

          <article className="stat-card">
            <div className="stat-top">
              <BrandIcon />
              <ArrowTrendIcon />
            </div>
            <strong>1</strong>
            <p>{t('dashboard.activeBarbers')}</p>
            <span>{t('dashboard.onTheFloor')}</span>
          </article>

          <article className="stat-card stat-card-mint">
            <div className="stat-top">
              <CheckIcon />
              <ArrowTrendIcon />
            </div>
            <strong>6</strong>
            <p>{t('dashboard.completed')}</p>
            <span>{t('dashboard.completionRate', { rate: 60 })}</span>
          </article>

          <article className="stat-card stat-card-amber">
            <div className="stat-top">
              <ClockIcon />
              <ArrowTrendIcon />
            </div>
            <strong>4</strong>
            <p>{t('dashboard.pending')}</p>
            <span>{t('dashboard.awaitingService')}</span>
          </article>
        </section>

        <section className="insights-grid">
          <article className="panel panel-chart">
            <div className="panel-heading">
              <div>
                <h3>{t('dashboard.todaysBookingsByBarber')}</h3>
                <p>{t('dashboard.completedVsPending')}</p>
              </div>
            </div>

            <div className="chart-block">
              <div className="chart-axis">
                <span>4</span>
                <span>3</span>
                <span>2</span>
                <span>1</span>
                <span>0</span>
              </div>
              <div className="chart-area">
                <div className="chart-bars">
                  <div className="bar bar-completed" />
                  <div className="bar bar-pending" />
                </div>
                <span className="bar-label">Kai</span>
              </div>
            </div>

            <div className="chart-legend">
              <span><i className="legend-dot legend-dark" />{t('common.completed')}</span>
              <span><i className="legend-dot legend-light" />{t('common.pending')}</span>
            </div>
          </article>

          <article className="panel panel-performance">
            <div className="panel-heading">
              <h3>{t('dashboard.barberPerformance')}</h3>
              <button type="button" className="panel-action">{t('dashboard.manage')}</button>
            </div>

            <div className="performance-row">
              <div className="avatar">K</div>
              <div className="performance-meta">
                <strong>Kai</strong>
                <span>1/3</span>
              </div>
            </div>

            <div className="performance-track">
              <div className="performance-fill" />
            </div>
          </article>
        </section>

        <section className="panel panel-table">
          <div className="panel-heading">
            <div>
              <h3>{t('dashboard.recentBookings')}</h3>
              <p>{t('dashboard.lastAppointments')}</p>
            </div>
            <Link to="/dashboard/bookings" className="panel-link">
              {t('dashboard.viewAll')}
            </Link>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('dashboard.client')}</th>
                  <th>{t('dashboard.barber')}</th>
                  <th>{t('dashboard.dateTime')}</th>
                  <th>{t('dashboard.status')}</th>
                  <th>ID</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <strong>{booking.client}</strong>
                      <span>{booking.phone}</span>
                    </td>
                    <td>{booking.barber}</td>
                    <td>
                      <strong>{booking.time}</strong>
                      <span>{booking.date}</span>
                    </td>
                    <td>
                      <span className={`status-pill status-${booking.status}`}>
                        {booking.status === 'completed' ? t('common.completed') : t('common.pending')}
                      </span>
                    </td>
                    <td>{booking.id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
    </AdminLayout>
  )
}

export default DashboardPage
