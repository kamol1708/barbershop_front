import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getBarbers } from '../lib/api.js'
import { clearCustomerSession, readCustomerSession } from '../lib/customerSession.js'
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

function BrandIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

function LocationIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

function PriceIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3v18M16.5 7.5c0-1.9-2-3.5-4.5-3.5S7.5 5.6 7.5 7.5S9.5 11 12 11s4.5 1.6 4.5 3.5S14.5 18 12 18s-4.5-1.6-4.5-3.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PremiumIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 8l3 8l3-5l3 5l3-8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5 19h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 10l5 5l5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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

const priceBySlug = {
  'kai-thompson': 50000,
  'marcus-rivera': 80000,
  'kamol-mamurov': 70000,
  burger: 55000,
  'test-barber-upload': 60000,
  'kamol-jamol-mustaqillik-13': 65000,
  'kamol-jamol-rohat-21': 75000,
  'kabir-bukhara': 70000,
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
}

const SAVED_LOCATION_KEY = 'barbershop_saved_location'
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

const featuredBarbers = [
  {
    id: 'hasan-husan-bukhara',
    name: 'Hasan & Husan',
    email: 'hasan-husan@example.com',
    imageUrl: null,
    address: 'Buxoro, Yandex Maps manzili bo‘yicha',
    latitude: 39.772775,
    longitude: 64.431908,
    phone: null,
    specialty: 'Erkaklar sartaroshxonasi',
    rating: 4.9,
    experience: '4+ yil',
    initials: 'HH',
    accent: 'graphite',
    bio: 'Hasan & Husan barbershop. Yandex Maps havolasi asosida qo‘shildi.',
    totalBookings: 0,
    todayBookings: 0,
  },
]

function getImageUrl(imageUrl, barberId) {
  if (barberId && BARBER_OVERRIDES[barberId]?.imageUrl) {
    return BARBER_OVERRIDES[barberId].imageUrl
  }

  if (
    barberId &&
    localImageBySlug[barberId] &&
    (barberId === 'kamol-jamol-mustaqillik-13' || barberId === 'kamol-jamol-rohat-21')
  ) {
    return localImageBySlug[barberId]
  }

  if (imageUrl?.startsWith('http://') || imageUrl?.startsWith('https://')) {
    return imageUrl
  }

  if (imageUrl) {
    const origin = import.meta.env.VITE_API_ORIGIN || 'http://127.0.0.1:8000'
    return `${origin}${imageUrl}`
  }

  if (barberId && localImageBySlug[barberId]) {
    return localImageBySlug[barberId]
  }

  return null
}

function getDisplayBarberName(barber) {
  return BARBER_OVERRIDES[barber.id]?.name || barber.name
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

function formatPrice(value) {
  if (!value) {
    return null
  }

  return `${new Intl.NumberFormat('ru-RU').format(value)} so'm`
}

function getBarberPrice(barber, index) {
  return priceBySlug[barber.id] || 50000 + index * 10000
}

function getBarberSchedule(barber) {
  return scheduleBySlug[barber.id] || '09:00 - 19:00'
}

function getShortLocation(address, t) {
  if (!address) {
    return t('booking.noAddress')
  }

  const parts = address.split(',')
  return parts.slice(-1)[0]?.trim() || address
}

function getNearestMapsUrl(barber) {
  if (!barber) {
    return null
  }

  if (barber.id === 'hasan-husan-bukhara') {
    return 'https://yandex.com/maps/org/175708230455/?ll=64.431908%2C39.772775&z=21'
  }

  if (barber.id === 'kabir-bukhara') {
    return 'https://2gis.uz/uz/bukhara/firm/70000001082469959?m=64.430764%2C39.763016%2F19.92'
  }

  if (barber.id === 'kamol-jamol-mustaqillik-13' || barber.id === 'kamol-jamol-rohat-21') {
    return 'https://maps.app.goo.gl/ERpFich4dnh9cATS7'
  }

  if (barber.latitude && barber.longitude) {
    return `https://www.google.com/maps/search/?api=1&query=${barber.latitude},${barber.longitude}`
  }

  if (barber.address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(barber.address)}`
  }

  return null
}

function parseCoordinatesFromText(value) {
  const input = value.trim()
  if (!input) {
    return null
  }

  const coordinatePatterns = [
    /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /[?&]query=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/,
  ]

  for (const pattern of coordinatePatterns) {
    const match = input.match(pattern)
    if (!match) {
      continue
    }

    const latitude = Number(match[1])
    const longitude = Number(match[2])
    if (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    ) {
      return { latitude, longitude }
    }
  }

  return null
}

function readSavedLocation() {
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

function saveLocation(location) {
  try {
    window.localStorage.setItem(SAVED_LOCATION_KEY, JSON.stringify(location))
  } catch {
    // Ignore storage errors.
  }
}

async function fetchApproximateLocationByIp() {
  const providers = [
    async () => {
      const response = await fetch('https://ipapi.co/json/')
      if (!response.ok) {
        throw new Error('ipapi_failed')
      }

      const data = await response.json()
      if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
        throw new Error('ipapi_missing_coords')
      }

      return {
        latitude: data.latitude,
        longitude: data.longitude,
      }
    },
    async () => {
      const response = await fetch('https://ipwho.is/')
      if (!response.ok) {
        throw new Error('ipwho_failed')
      }

      const data = await response.json()
      if (!data.success || typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
        throw new Error('ipwho_missing_coords')
      }

      return {
        latitude: data.latitude,
        longitude: data.longitude,
      }
    },
  ]

  for (const provider of providers) {
    try {
      return await provider()
    } catch {
      // Try the next provider.
    }
  }

  return null
}

function getBestDeviceLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('geolocation_not_supported'))
      return
    }

    let watchId = null
    let bestPosition = null
    let settled = false

    const finish = (callback, value) => {
      if (settled) {
        return
      }

      settled = true
      if (watchId != null) {
        navigator.geolocation.clearWatch(watchId)
      }
      callback(value)
    }

    const acceptPosition = (position) => {
      const accuracy = typeof position.coords.accuracy === 'number' ? position.coords.accuracy : Number.POSITIVE_INFINITY
      const currentBestAccuracy =
        bestPosition && typeof bestPosition.coords.accuracy === 'number'
          ? bestPosition.coords.accuracy
          : Number.POSITIVE_INFINITY

      if (!bestPosition || accuracy < currentBestAccuracy) {
        bestPosition = position
      }

      if (accuracy <= 120) {
        finish(resolve, bestPosition)
      }
    }

    const fail = (error) => {
      if (bestPosition) {
        finish(resolve, bestPosition)
        return
      }

      finish(reject, error)
    }

    watchId = navigator.geolocation.watchPosition(
      acceptPosition,
      fail,
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    )

    window.setTimeout(() => {
      if (bestPosition) {
        finish(resolve, bestPosition)
        return
      }

      if (!settled) {
        finish(reject, new Error('geolocation_timeout'))
      }
    }, 12000)
  })
}

function BookingPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [barbers, setBarbers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [locationError, setLocationError] = useState('')
  const [locationLoading, setLocationLoading] = useState(false)
  const [locationPermission, setLocationPermission] = useState('unknown')
  const [locationModalOpen, setLocationModalOpen] = useState(false)
  const [userLocation, setUserLocation] = useState(null)
  const [locationSource, setLocationSource] = useState('none')
  const [locationAccuracy, setLocationAccuracy] = useState(null)
  const [manualLocationValue, setManualLocationValue] = useState('')
  const [hasSavedLocation, setHasSavedLocation] = useState(false)
  const [sortMode, setSortMode] = useState('default')
  const [currentUser, setCurrentUser] = useState(() => readCustomerSession()?.user ?? null)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const accountMenuRef = useRef(null)

  useEffect(() => {
    const session = readCustomerSession()
    if (session?.user) {
      setCurrentUser(session.user)
    }

    const savedLocation = readSavedLocation()
    if (savedLocation) {
      setUserLocation({
        latitude: savedLocation.latitude,
        longitude: savedLocation.longitude,
      })
      setLocationSource(savedLocation.source || 'manual')
      setLocationAccuracy(savedLocation.accuracy ?? null)
      setHasSavedLocation(true)
    }

    let ignore = false

    async function loadBarbers() {
      try {
        setLoading(true)
        setError('')
        const { barbers: barberList } = await getBarbers()
        if (!ignore) {
          const mergedBarbers = [...featuredBarbers, ...barberList.filter((barber) => !featuredBarbers.some((item) => item.id === barber.id))]
          setBarbers(mergedBarbers)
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

  useEffect(() => {
    function handleOutsideClick(event) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  useEffect(() => {
    let permissionStatus = null

    async function loadPermissionState() {
      if (!navigator.permissions?.query) {
        return
      }

      try {
        permissionStatus = await navigator.permissions.query({ name: 'geolocation' })
        setLocationPermission(permissionStatus.state)
        permissionStatus.onchange = () => {
          setLocationPermission(permissionStatus.state)
        }
      } catch {
        setLocationPermission('unknown')
      }
    }

    loadPermissionState()

    return () => {
      if (permissionStatus) {
        permissionStatus.onchange = null
      }
    }
  }, [])

  function handleCustomerSignOut() {
    clearCustomerSession()
    setCurrentUser(null)
    setAccountMenuOpen(false)
    navigate('/', { replace: true })
  }

  function applyManualLocation() {
    const coordinates = parseCoordinatesFromText(manualLocationValue)
    if (!coordinates) {
      setLocationError(t('booking.manualLocationInvalid'))
      return
    }

    setUserLocation(coordinates)
    setLocationAccuracy(null)
    setSortMode('nearest')
    setLocationSource('manual')
    setLocationLoading(false)
    setLocationModalOpen(false)
    setHasSavedLocation(true)
    saveLocation({
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      source: 'manual',
      accuracy: null,
    })
    setLocationError(t('booking.manualLocationSuccess'))
  }

  async function useApproximateLocation() {
    const approximateLocation = await fetchApproximateLocationByIp()

    if (approximateLocation) {
      setUserLocation(approximateLocation)
      setLocationAccuracy(null)
      setSortMode('nearest')
      setLocationSource('ip')
      setLocationLoading(false)
      setLocationError(t('booking.locationApproximateSuccess'))
      return
    }

    setUserLocation(null)
    setLocationAccuracy(null)
    setLocationSource('none')
    setLocationLoading(false)
    setLocationError(t('booking.locationDenied'))
  }

  async function handleApproximateLocationRequest() {
    setLocationModalOpen(false)
    setLocationError('')
    setLocationSource('none')
    setLocationLoading(true)
    setLocationAccuracy(null)
    await useApproximateLocation()
  }

  async function requestUserLocation() {
    if (!navigator.geolocation) {
      setUserLocation(null)
      setLocationSource('none')
      setLocationLoading(false)
      setLocationAccuracy(null)
      setLocationError(t('booking.locationNotSupported'))
      return
    }

    setLocationError('')
    setLocationSource('none')
    setLocationLoading(true)
    setLocationAccuracy(null)

    try {
      const position = await getBestDeviceLocation()
      const accuracy = typeof position.coords.accuracy === 'number' ? Math.round(position.coords.accuracy) : null

      setUserLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      })
      setLocationAccuracy(accuracy)
      setSortMode('nearest')
      setLocationSource('device')
      setLocationLoading(false)
      setHasSavedLocation(true)
      saveLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        source: 'device',
        accuracy,
      })
      setLocationError(
        accuracy != null && accuracy <= 120
          ? t('booking.locationSuccess')
          : t('booking.locationApproximateDeviceSuccess', { accuracy: accuracy ?? '...' }),
      )
    } catch {
      setUserLocation(null)
      setLocationSource('none')
      setLocationLoading(false)
      setLocationAccuracy(null)
      if (locationPermission === 'denied') {
        setLocationError(t('booking.locationBlocked'))
        return
      }
      setLocationError(t('booking.locationDenied'))
    }
  }

  function handleSortChange(nextMode) {
    if (nextMode === 'nearest') {
      if (hasSavedLocation && userLocation && (locationSource === 'device' || locationSource === 'manual')) {
        setSortMode('nearest')
        setLocationLoading(false)
        setLocationError(t('booking.savedLocationUsed'))
        return
      }

      setLocationModalOpen(true)
      return
    }

    setSortMode(nextMode)
    setLocationLoading(false)
    setLocationError('')
  }

  function confirmLocationRequest() {
    setLocationModalOpen(false)
    void requestUserLocation()
  }

  function handleRefreshLocation() {
    setLocationModalOpen(true)
    setLocationError('')
  }

  function openBooking(barberId) {
    navigate(`/booking/${barberId}`)
  }

  const enhancedBarbers = useMemo(
    () =>
      barbers.map((barber, index) => ({
        ...barber,
        imageSrc: getImageUrl(barber.imageUrl, barber.id),
        distanceMeters: calculateDistanceMeters(userLocation, barber),
        distanceLabel: formatDistance(calculateDistanceMeters(userLocation, barber)),
        priceValue: getBarberPrice(barber, index),
        priceLabel: formatPrice(getBarberPrice(barber, index)),
        schedule: getBarberSchedule(barber),
        shortLocation: getShortLocation(barber.address, t),
        mapsUrl: getNearestMapsUrl(barber),
      })),
    [barbers, t, userLocation],
  )

  const visibleBarbers = useMemo(() => {
    const items = [...enhancedBarbers]

    if (sortMode === 'nearest') {
      items.sort((left, right) => {
        if (locationSource === 'none') {
          return right.rating - left.rating
        }
        if (left.distanceMeters == null && right.distanceMeters == null) {
          return right.rating - left.rating
        }
        if (left.distanceMeters == null) {
          return 1
        }
        if (right.distanceMeters == null) {
          return -1
        }
        return left.distanceMeters - right.distanceMeters
      })
      return items
    }

    if (sortMode === 'cheapest') {
      items.sort((left, right) => left.priceValue - right.priceValue)
      return items
    }

    if (sortMode === 'premium') {
      items.sort((left, right) => right.priceValue - left.priceValue)
      return items
    }

    items.sort((left, right) => right.rating - left.rating)
    return items
  }, [enhancedBarbers, locationSource, sortMode])

  const nearestBarber =
    sortMode === 'nearest' && locationSource !== 'none'
      ? visibleBarbers.find((barber) => barber.distanceMeters != null) || null
      : null
  const nearestMapsUrl = getNearestMapsUrl(nearestBarber)

  return (
    <main className="booking-showcase-page">
      <div className="booking-showcase-shell">
        <header className="booking-showcase-header">
          <Link to="/booking" className="booking-showcase-brand">
            <span className="booking-showcase-brandmark">
              <BrandIcon />
            </span>
            <span className="booking-showcase-brandcopy">
              <strong>{t('common.brand')}</strong>
              <small>{t('common.premiumBarbershop')}</small>
            </span>
          </Link>

          <div className="booking-showcase-actions">
            <div className="booking-language-switcher" role="group" aria-label="language switcher">
              <button
                type="button"
                className={`booking-language-chip${i18n.language === 'uz' ? ' booking-language-chip-active' : ''}`}
                onClick={() => i18n.changeLanguage('uz')}
              >
                <span>UZ</span>
              </button>
              <button
                type="button"
                className={`booking-language-chip${i18n.language === 'ru' ? ' booking-language-chip-active' : ''}`}
                onClick={() => i18n.changeLanguage('ru')}
              >
                <span>RU</span>
              </button>
            </div>

            <ThemeToggleInline />

            <div className="booking-account-dropdown" ref={accountMenuRef}>
              <button
                type="button"
                className="booking-account-trigger"
                onClick={() => setAccountMenuOpen((current) => !current)}
              >
                <span className="booking-account-avatar">
                  {currentUser?.initials || 'JD'}
                </span>
                <span className="booking-account-copy">
                  <strong>{currentUser?.fullName || t('booking.customerLogin')}</strong>
                  <small>{currentUser ? t('customer.userRole') : t('customer.openCabinet')}</small>
                </span>
                <ChevronDownIcon />
              </button>

              {accountMenuOpen ? (
                <div className="booking-account-menu">
                  {currentUser ? (
                    <>
                      <Link to="/booking/my-bookings" className="booking-account-menu-item" onClick={() => setAccountMenuOpen(false)}>
                        {t('customer.menuBookings')}
                      </Link>
                      <button type="button" className="booking-account-menu-item booking-account-menu-button" onClick={handleCustomerSignOut}>
                        {t('customer.signOut')}
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/" className="booking-account-menu-item" onClick={() => setAccountMenuOpen(false)}>
                        {t('customer.signIn')}
                      </Link>
                      <Link to="/barber/login" className="booking-account-menu-item" onClick={() => setAccountMenuOpen(false)}>
                        {t('booking.barberLogin')}
                      </Link>
                    </>
                  )}
                </div>
              ) : null}
            </div>

          </div>
        </header>

        <section className="booking-showcase-top">
          <div className="booking-showcase-hero">
            <h1>{t('booking.title')}</h1>
            <p>{t('booking.subtitle')}</p>
            {nearestBarber ? (
              <a
                href={nearestMapsUrl || '#'}
                target="_blank"
                rel="noreferrer"
                className={`booking-showcase-nearest${nearestMapsUrl ? ' booking-showcase-nearest-link' : ''}`}
              >
                <span>{t('booking.nearestBadge')}</span>
                <strong>{getDisplayBarberName(nearestBarber)}</strong>
                <small>{nearestBarber.distanceLabel ? t('booking.distanceAway', { distance: nearestBarber.distanceLabel }) : t('booking.openInMaps')}</small>
                {nearestMapsUrl ? <em>{locationSource === 'device' && locationAccuracy ? t('booking.openInMapsWithAccuracy', { accuracy: locationAccuracy }) : t('booking.openInMaps')}</em> : null}
              </a>
            ) : null}
          </div>

          <aside className="booking-showcase-filter">
            <span className="booking-showcase-filter-label">{t('booking.filterTitle')}</span>
            <div className="booking-showcase-filter-grid">
              <button
                type="button"
                className={`booking-filter-button${sortMode === 'nearest' ? ' booking-filter-button-active' : ''}`}
                onClick={() => handleSortChange('nearest')}
              >
                <LocationIcon />
                <span>{locationLoading ? t('booking.locationLoading') : t('booking.nearestFilter')}</span>
              </button>
              <button
                type="button"
                className={`booking-filter-button${sortMode === 'cheapest' ? ' booking-filter-button-active' : ''}`}
                onClick={() => handleSortChange('cheapest')}
              >
                <PriceIcon />
                <span>{t('booking.cheapestFilter')}</span>
              </button>
              <button
                type="button"
                className={`booking-filter-button${sortMode === 'premium' ? ' booking-filter-button-active' : ''}`}
                onClick={() => handleSortChange('premium')}
              >
                <PremiumIcon />
                <span>{t('booking.premiumFilter')}</span>
              </button>
            </div>
            {locationError ? (
              <p className={`booking-showcase-filter-status${locationSource !== 'none' ? ' booking-showcase-filter-status-info' : ' booking-showcase-filter-status-error'}`}>
                {locationError}
              </p>
            ) : null}
            <p className="booking-showcase-filter-hint">
              {locationLoading
                ? t('booking.locationPromptHint')
                : locationSource === 'device' && nearestBarber
                  ? t('booking.nearestHintReady')
                  : locationSource === 'ip' && nearestBarber
                    ? t('booking.nearestHintApproximate')
                    : locationSource === 'manual' && nearestBarber
                      ? t('booking.nearestHintManual')
                  : t('booking.locationAccess')}
            </p>
            {hasSavedLocation ? (
              <button type="button" className="booking-showcase-filter-link" onClick={handleRefreshLocation}>
                {t('booking.refreshLocation')}
              </button>
            ) : null}
          </aside>
        </section>

        {locationModalOpen ? (
          <div className="booking-location-modal-backdrop" onClick={() => setLocationModalOpen(false)} role="presentation">
            <section className="booking-location-modal" role="dialog" aria-modal="true" aria-labelledby="location-modal-title" onClick={(event) => event.stopPropagation()}>
              <h2 id="location-modal-title">{t('booking.locationModalTitle')}</h2>
              <p>{t('booking.locationModalText')}</p>
              <label className="booking-location-modal-field">
                <span>{t('booking.manualLocationLabel')}</span>
                <input
                  type="text"
                  value={manualLocationValue}
                  onChange={(event) => setManualLocationValue(event.target.value)}
                  placeholder={t('booking.manualLocationPlaceholder')}
                />
                <small>{t('booking.manualLocationHint')}</small>
              </label>
              <div className="booking-location-modal-actions">
                <button type="button" className="booking-location-modal-secondary" onClick={() => setLocationModalOpen(false)}>
                  {t('booking.locationModalCancel')}
                </button>
                <button type="button" className="booking-location-modal-secondary" onClick={applyManualLocation}>
                  {t('booking.manualLocationApply')}
                </button>
                <button type="button" className="booking-location-modal-secondary" onClick={() => void handleApproximateLocationRequest()}>
                  {t('booking.locationApproximateAction')}
                </button>
                <button type="button" className="booking-location-modal-primary" onClick={confirmLocationRequest}>
                  {t('booking.locationModalConfirm')}
                </button>
              </div>
            </section>
          </div>
        ) : null}

        {loading ? <div className="booking-showcase-state">{t('booking.loadingBarbers')}</div> : null}
        {error ? <div className="booking-showcase-state booking-showcase-state-error">{error}</div> : null}

        {!loading && !error ? (
          <section className="booking-showcase-grid">
            {visibleBarbers.map((barber) => (
              <article
                className="booking-showcase-card booking-showcase-card-clickable"
                key={barber.id}
                role="link"
                tabIndex={0}
                onClick={() => openBooking(barber.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    openBooking(barber.id)
                  }
                }}
              >
                {barber.imageSrc ? (
                  <img
                    src={barber.imageSrc}
                    alt={getDisplayBarberName(barber)}
                    className="booking-showcase-card-image"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className={`booking-showcase-card-fallback booking-showcase-card-fallback-${barber.accent || 'graphite'}`}>
                    <span>{barber.initials || getDisplayBarberName(barber).charAt(0)}</span>
                  </div>
                )}

                <div className="booking-showcase-card-overlay" />

                <div className="booking-showcase-card-top">
                  <span className="booking-showcase-card-mark">
                    <BrandIcon />
                  </span>
                  <span className="booking-showcase-card-rating">
                    <StarIcon />
                    {barber.rating?.toFixed?.(1) || barber.rating}
                  </span>
                </div>

                <div className="booking-showcase-card-body">
                  <div className="booking-showcase-card-copy">
                    <h3>{getDisplayBarberName(barber)}</h3>
                    <p>{barber.specialty}</p>
                  </div>

                  <div className="booking-showcase-card-info">
                    <div className="booking-showcase-card-chip">
                      <span>{t('booking.workingHours')}</span>
                      <strong>{barber.schedule}</strong>
                    </div>
                    <div className="booking-showcase-card-chip">
                      <span>{t('booking.locationLabel')}</span>
                      <strong title={barber.address || barber.shortLocation}>{barber.shortLocation}</strong>
                    </div>
                    <div className="booking-showcase-card-chip booking-showcase-card-chip-price">
                      <span>{t('booking.priceLabel')}</span>
                      <strong>{barber.priceLabel || t('booking.noPrice')}</strong>
                    </div>
                  </div>

                  <div className="booking-showcase-card-footer">
                    <div className="booking-showcase-card-meta">
                      {barber.distanceLabel ? <span>{t('booking.distanceAway', { distance: barber.distanceLabel })}</span> : null}
                      {barber.address ? <span>{barber.address}</span> : null}
                    </div>
                    <div className="booking-showcase-card-actions">
                      {barber.mapsUrl ? (
                        <a
                          href={barber.mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="booking-showcase-card-map-link"
                          onClick={(event) => event.stopPropagation()}
                        >
                          {t('booking.openInMaps')}
                        </a>
                      ) : null}
                      <Link
                        to={`/booking/${barber.id}`}
                        className="booking-showcase-card-link"
                        onClick={(event) => event.stopPropagation()}
                      >
                        {t('booking.selectBarber', { name: getDisplayBarberName(barber) })}
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : null}
      </div>
    </main>
  )
}

export default BookingPage
