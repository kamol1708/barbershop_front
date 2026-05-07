import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import kamolJamolImage from '../assets/download-card.jpg'
import { getBarbers } from '../lib/api.js'
import MobileNav from './MobileNav.jsx'
import './mobile.css'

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

const SAVED_LOCATION_KEY = 'barbershop_saved_location'

function ScissorsIcon() {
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

function StarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 3.8l2.45 4.96l5.48.8l-3.97 3.86l.94 5.46L12 16.3l-4.9 2.58l.94-5.46L4.07 9.56l5.48-.8L12 3.8Z" />
    </svg>
  )
}

function MapPinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21s6-5.4 6-11a6 6 0 1 0-12 0c0 5.6 6 11 6 11Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0a9 9 0 0 1 18 0Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const localImageBySlug = {
  'kamol-jamol-mustaqillik-13': kamolJamolImage,
  'kamol-jamol-rohat-21': kamolJamolImage,
}

const priceBySlug = {
  'kai-thompson': 50000,
  'marcus-rivera': 80000,
  'kamol-mamurov': 70000,
  burger: 55000,
  'test-barber-upload': 60000,
  'kamol-jamol-mustaqillik-13': 65000,
  'kamol-jamol-rohat-21': 75000,
  'hasan-husan-bukhara': 50000,
  'kabir-bukhara': 70000,
  kabir: 70000,
}

const scheduleBySlug = {
  'kai-thompson': '09:00 - 19:00',
  'marcus-rivera': '10:00 - 20:00',
  'kamol-mamurov': '09:30 - 19:30',
  burger: '09:00 - 18:00',
  'test-barber-upload': '10:00 - 19:00',
  'kamol-jamol-mustaqillik-13': '08:30 - 20:30',
  'kamol-jamol-rohat-21': '09:00 - 21:00',
  'hasan-husan-bukhara': '09:00 - 22:00',
  'kabir-bukhara': '09:00 - 21:00',
  kabir: '09:00 - 19:00',
}

function formatPrice(value) {
  return `${new Intl.NumberFormat('ru-RU').format(value)} so'm`
}

function getBarberPrice(barber) {
  return priceBySlug[barber.id] || 50000
}

function readSavedLocation() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const rawValue = window.localStorage.getItem(SAVED_LOCATION_KEY)
    if (!rawValue) {
      return null
    }

    const parsedValue = JSON.parse(rawValue)
    if (
      !parsedValue ||
      typeof parsedValue.latitude !== 'number' ||
      typeof parsedValue.longitude !== 'number'
    ) {
      return null
    }

    return parsedValue
  } catch {
    return null
  }
}

function calculateDistanceMeters(userLocation, barber) {
  if (!userLocation || !barber.latitude || !barber.longitude) {
    return null
  }

  const toRadians = (value) => (value * Math.PI) / 180
  const earthRadius = 6371000
  const dLat = toRadians(barber.latitude - userLocation.latitude)
  const dLon = toRadians(barber.longitude - userLocation.longitude)
  const lat1 = toRadians(userLocation.latitude)
  const lat2 = toRadians(barber.latitude)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(earthRadius * c)
}

function formatDistance(distanceMeters) {
  if (distanceMeters == null) {
    return null
  }

  if (distanceMeters < 1000) {
    return `${distanceMeters} m`
  }

  return `${(distanceMeters / 1000).toFixed(1)} km`
}

function getImageUrl(barber) {
  if (BARBER_OVERRIDES[barber.id]?.imageUrl) {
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

  return null
}

function getDisplayBarberName(barber) {
  return BARBER_OVERRIDES[barber.id]?.name || barber.name
}

function MobileHomePage() {
  const { t } = useTranslation()
  const [barbers, setBarbers] = useState([])
  const [query, setQuery] = useState('')
  const [sortMode, setSortMode] = useState('default')
  const [userLocation, setUserLocation] = useState(() => readSavedLocation())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadBarbers() {
      try {
        setLoading(true)
        setError('')
        const { barbers: barberList } = await getBarbers()
        if (!ignore) {
          setBarbers(barberList)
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

    loadBarbers()

    return () => {
      ignore = true
    }
  }, [])

  async function handleNearestSort() {
    if (userLocation) {
      setSortMode('nearest')
      return
    }

    if (!navigator.geolocation) {
      setError(t('booking.locationNotSupported'))
      return
    }

    try {
      setError('')

      const location = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (position) =>
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            }),
          reject,
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
        )
      })

      setUserLocation(location)
      try {
        window.localStorage.setItem(SAVED_LOCATION_KEY, JSON.stringify(location))
      } catch {
        // Ignore storage errors.
      }
      setSortMode('nearest')
    } catch {
      setError(t('booking.locationAccess'))
    }
  }

  const visibleBarbers = useMemo(() => {
    const search = query.trim().toLowerCase()
    const filteredBarbers = search
      ? barbers.filter((barber) =>
          [getDisplayBarberName(barber), barber.specialty, barber.address]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(search)),
        )
      : [...barbers]

    const enrichedBarbers = filteredBarbers.map((barber) => ({
      ...barber,
      mobilePrice: getBarberPrice(barber),
      distanceMeters: calculateDistanceMeters(userLocation, barber),
    }))

    if (sortMode === 'cheapest') {
      return enrichedBarbers.sort((left, right) => left.mobilePrice - right.mobilePrice)
    }

    if (sortMode === 'premium') {
      return enrichedBarbers.sort((left, right) => right.mobilePrice - left.mobilePrice)
    }

    if (sortMode === 'nearest') {
      return enrichedBarbers.sort((left, right) => {
        const leftDistance = left.distanceMeters ?? Number.POSITIVE_INFINITY
        const rightDistance = right.distanceMeters ?? Number.POSITIVE_INFINITY
        return leftDistance - rightDistance
      })
    }

    return enrichedBarbers
  }, [barbers, query, sortMode, userLocation])

  const hasDistanceData = useMemo(
    () => visibleBarbers.some((barber) => barber.distanceMeters != null),
    [visibleBarbers],
  )

  return (
    <main className="mobile-app-shell">
      <section className="mobile-app-screen">
        <header className="mobile-app-header">
          <div className="mobile-app-brand">
            <span className="mobile-app-logo">
              <ScissorsIcon />
            </span>
            <div>
              <strong>{t('common.brand')}</strong>
              <small>{t('common.premiumBarbershop')}</small>
            </div>
          </div>

          <Link to="/booking" className="mobile-app-web-link">
            Web
          </Link>
        </header>

        <section className="mobile-app-hero">
          <p className="mobile-app-kicker">{t('booking.barberLogin')}</p>
          <h1>{t('booking.title')}</h1>
          <span>{t('booking.subtitle')}</span>
        </section>

        <label className="mobile-app-search">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('adminBookings.searchPlaceholder')}
          />
        </label>

        <section className="mobile-app-chips">
          <button
            type="button"
            className={`mobile-app-chip${sortMode === 'nearest' ? ' mobile-app-chip-active' : ''}`}
            onClick={handleNearestSort}
          >
            {t('booking.nearestFilter')}
          </button>
          <button
            type="button"
            className={`mobile-app-chip${sortMode === 'cheapest' ? ' mobile-app-chip-active' : ''}`}
            onClick={() => setSortMode('cheapest')}
          >
            {t('booking.cheapestFilter')}
          </button>
          <button
            type="button"
            className={`mobile-app-chip${sortMode === 'premium' ? ' mobile-app-chip-active' : ''}`}
            onClick={() => setSortMode('premium')}
          >
            {t('booking.premiumFilter')}
          </button>
        </section>

        {sortMode === 'nearest' && hasDistanceData ? (
          <div className="mobile-app-hint">{t('booking.nearestReady')}</div>
        ) : null}

        {loading ? <div className="mobile-app-state">{t('booking.loadingBarbers')}</div> : null}
        {error ? <div className="mobile-app-state mobile-app-state-error">{error}</div> : null}

        {!loading && !error ? (
          <section className="mobile-app-list">
            {visibleBarbers.map((barber) => (
              <Link to={`/mobile/booking/${barber.id}`} className="mobile-app-card" key={barber.id}>
                <div className="mobile-app-card-media">
                  {getImageUrl(barber) ? (
                    <img src={getImageUrl(barber)} alt={getDisplayBarberName(barber)} className="mobile-app-card-image" />
                  ) : (
                    <div className="mobile-app-card-fallback">
                      <span>{barber.initials || getDisplayBarberName(barber).charAt(0)}</span>
                    </div>
                  )}
                  <span className="mobile-app-card-rating">
                    <StarIcon />
                    {barber.rating?.toFixed?.(1) || barber.rating}
                  </span>
                </div>

                <div className="mobile-app-card-body">
                  <div className="mobile-app-card-copy">
                    <h3>{getDisplayBarberName(barber)}</h3>
                    <p>{barber.specialty || t('barbers.profileNotFilled')}</p>
                  </div>

                  <div className="mobile-app-card-meta">
                    <span>
                      <ClockIcon />
                      {scheduleBySlug[barber.id] || '09:00 - 19:00'}
                    </span>
                    <span>
                      <MapPinIcon />
                      {sortMode === 'nearest' && barber.distanceMeters != null
                        ? formatDistance(barber.distanceMeters)
                        : barber.address || t('booking.noAddress')}
                    </span>
                  </div>

                  <div className="mobile-app-card-footer">
                    <strong>{formatPrice(barber.mobilePrice)}</strong>
                    <em>{t('booking.selectBarber', { name: getDisplayBarberName(barber) })}</em>
                  </div>
                </div>
              </Link>
            ))}
          </section>
        ) : null}

        <MobileNav />
      </section>
    </main>
  )
}

export default MobileHomePage
