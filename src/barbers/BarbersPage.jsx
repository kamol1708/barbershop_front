import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AdminLayout from '../admin/AdminLayout.jsx'
import { createBarber, deleteBarber, getBarbers, updateBarber } from '../lib/api.js'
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

function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function StarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 3.8l2.45 4.96l5.48.8l-3.97 3.86l.94 5.46L12 16.3l-4.9 2.58l.94-5.46L4.07 9.56l5.48-.8L12 3.8Z" />
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 20h4l10-10a2.1 2.1 0 0 0-4-4L4 16v4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7h16M9 7V4h6v3m-7 4v6m4-6v6m4-6v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 10l5 5l5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const initialForm = {
  name: '',
  email: '',
  password: '',
  experience: '',
}

const localImageBySlug = {
  'kamol-jamol-mustaqillik-13': kamolJamolLuxImage,
  'kamol-jamol-rohat-21': kamolJamolLuxImage,
  'hasan-husan-bukhara': defaultBarberImage,
  'kai-thompson': defaultBarberImage,
  'marcus-rivera': defaultBarberImage,
  'test-barber-upload': defaultBarberImage,
  'kamol-mamurov': defaultBarberImage,
  'kabir-bukhara': defaultBarberImage,
  burger: defaultBarberImage,
}

function formatHandle(name) {
  return `@${name.toLowerCase().replace(/\s+/g, '')}`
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

function getGoogleMapsPlaceUrl(barber) {
  if (barber.latitude && barber.longitude) {
    if (barber.id === 'kabir-bukhara') {
      return 'https://2gis.uz/uz/bukhara/firm/70000001082469959?m=64.430764%2C39.763016%2F19.92'
    }

    if (barber.id === 'hasan-husan-bukhara') {
      return 'https://yandex.com/maps/org/175708230455/?ll=64.431908%2C39.772775&z=21'
    }

    return `https://www.google.com/maps/search/?api=1&query=${barber.latitude},${barber.longitude}`
  }

  if (barber.address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(barber.address)}`
  }

  return null
}

function getAdminImageUrl(barber) {
  if (!barber) {
    return null
  }

  if (BARBER_OVERRIDES[barber.id]?.imageUrl) {
    return BARBER_OVERRIDES[barber.id].imageUrl
  }

  if (
    localImageBySlug[barber.id] &&
    (barber.id === 'kamol-jamol-mustaqillik-13' || barber.id === 'kamol-jamol-rohat-21')
  ) {
    return localImageBySlug[barber.id]
  }

  if (barber.imageUrl?.startsWith('http://') || barber.imageUrl?.startsWith('https://')) {
    return barber.imageUrl
  }

  if (barber.imageUrl) {
    return `${import.meta.env.VITE_API_ORIGIN || 'http://127.0.0.1:8000'}${barber.imageUrl}`
  }

  return localImageBySlug[barber.id] || null
}

function getDisplayBarberName(barber) {
  return BARBER_OVERRIDES[barber.id]?.name || barber.name
}

function BarbersPage() {
  const { t } = useTranslation()
  const [barbers, setBarbers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingBarberId, setEditingBarberId] = useState(null)
  const [expandedBarberId, setExpandedBarberId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [userLocation, setUserLocation] = useState(null)
  const [locationError, setLocationError] = useState('')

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

  function requestUserLocation() {
    if (!navigator.geolocation) {
      setLocationError(t('booking.locationNotSupported'))
      return
    }

    setLocationError('')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setLocationError('')
      },
      () => {
        setLocationError(t('booking.locationDenied'))
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    )
  }

  useEffect(() => {
    requestUserLocation()
  }, [])

  function openModal() {
    setSubmitError('')
    setForm(initialForm)
    setEditingBarberId(null)
    setImageFile(null)
    setImagePreview('')
    setIsModalOpen(true)
  }

  function openEditModal(barber) {
    setSubmitError('')
    setEditingBarberId(barber.id)
    setForm({
      name: barber.name,
      email: barber.email || '',
      password: '',
      experience: barber.experience && barber.experience !== '-' ? barber.experience : '',
    })
    setImageFile(null)
    setImagePreview(barber.imageUrl || '')
    setIsModalOpen(true)
  }

  function closeModal() {
    if (isSubmitting) {
      return
    }

    setIsModalOpen(false)
    setSubmitError('')
    setEditingBarberId(null)
    setImageFile(null)
    setImagePreview('')
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] || null
    setImageFile(file)
    setImagePreview(file ? URL.createObjectURL(file) : '')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setIsSubmitting(true)
      setSubmitError('')

      const payload = new FormData()
      payload.append('name', form.name.trim())
      payload.append('email', form.email.trim())
      payload.append('password', form.password)
      payload.append('experience', form.experience.trim())
      if (imageFile) {
        payload.append('image', imageFile)
      }

      if (editingBarberId) {
        const { barber } = await updateBarber(editingBarberId, payload)
        setBarbers((current) => current.map((item) => (item.id === editingBarberId ? barber : item)))
      } else {
        const { barber } = await createBarber(payload)
        setBarbers((current) => [...current, barber])
      }

      setIsModalOpen(false)
      setForm(initialForm)
      setEditingBarberId(null)
    } catch (requestError) {
      setSubmitError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(barber) {
    const confirmed = window.confirm(t('barbers.deleteConfirm', { name: barber.name }))
    if (!confirmed) {
      return
    }

    try {
      setActionError('')
      await deleteBarber(barber.id)
      setBarbers((current) => current.filter((item) => item.id !== barber.id))
      setExpandedBarberId((current) => (current === barber.id ? null : current))
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  function toggleExpanded(barberId) {
    setExpandedBarberId((current) => (current === barberId ? null : barberId))
  }

  const sortedBarbers = [...barbers].sort((left, right) => {
    const leftDistance = calculateDistanceMeters(userLocation, left)
    const rightDistance = calculateDistanceMeters(userLocation, right)

    if (leftDistance == null && rightDistance == null) {
      return 0
    }
    if (leftDistance == null) {
      return 1
    }
    if (rightDistance == null) {
      return -1
    }
    return leftDistance - rightDistance
  })

  const nearestBarber = userLocation
    ? sortedBarbers.find((barber) => calculateDistanceMeters(userLocation, barber) != null)
    : null

  return (
    <AdminLayout>
      <header className="dashboard-header barbers-header">
        <div>
          <h1>{t('barbers.title')}</h1>
          <p>{t('barbers.teamCount', { count: barbers.length })}</p>
          <div className="barbers-location-tools">
            <button type="button" className="barbers-location-button" onClick={requestUserLocation}>
              {t('booking.useCurrentLocation')}
            </button>
            {locationError ? <span className="barbers-location-error">{locationError}</span> : null}
            {nearestBarber ? (
              <span className="barbers-nearest-summary">
                {t('booking.nearestBadge')}: {getDisplayBarberName(nearestBarber)} • {formatDistance(calculateDistanceMeters(userLocation, nearestBarber))}
              </span>
            ) : null}
          </div>
        </div>

        <button type="button" className="barbers-add-button" onClick={openModal}>
          <PlusIcon />
          <span>{t('barbers.addBarber')}</span>
        </button>
      </header>

      {loading ? <section className="panel"><p className="barbers-state">{t('barbers.loadingBarbers')}</p></section> : null}
      {error ? <section className="panel"><p className="barbers-state barbers-state-error">{error}</p></section> : null}
      {actionError ? <section className="panel"><p className="barbers-state barbers-state-error">{actionError}</p></section> : null}

      {!loading && !error ? (
        <section className="barbers-list">
          {sortedBarbers.map((barber) => {
            const mapsUrl = getGoogleMapsPlaceUrl(barber)
            const distance = formatDistance(calculateDistanceMeters(userLocation, barber))

            return (
            <article className={`barber-admin-card${expandedBarberId === barber.id ? ' barber-admin-card-expanded' : ''}`} key={barber.id}>
              <div className="barber-admin-card-head">
                <div className="barber-admin-main">
                  <div className={`barber-admin-avatar barber-admin-avatar-${barber.accent || 'graphite'}`}>
                    {getAdminImageUrl(barber) ? (
                      <img
                        src={getAdminImageUrl(barber)}
                        alt={getDisplayBarberName(barber)}
                        className="barber-admin-avatar-image"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span>{barber.initials || getDisplayBarberName(barber).charAt(0)}</span>
                    )}
                  </div>

                  <div className="barber-admin-copy">
                    <div className="barber-admin-topline">
                      {nearestBarber?.id === barber.id && distance ? (
                        <span className="barber-admin-nearest-badge">{t('booking.nearestBadge')}</span>
                      ) : null}
                      <h3>{getDisplayBarberName(barber)}</h3>
                      <span className="barber-admin-rating">
                        <StarIcon />
                        {barber.rating}
                      </span>
                    </div>

                    <p>{barber.specialty || t('barbers.profileNotFilled')}</p>

                  <div className="barber-admin-meta">
                      <span>{t('barbers.exp', { value: barber.experience })}</span>
                      <span>{formatHandle(getDisplayBarberName(barber))}</span>
                      <span>{t('barbers.totalBookings', { count: barber.totalBookings || 0 })}</span>
                      {distance ? <span>{t('booking.distanceAway', { distance })}</span> : null}
                    </div>
                  </div>
                </div>

                <div className="barber-admin-side">
                  <div className="barber-admin-count">
                  <strong>{barber.todayBookings || 0}</strong>
                    <span>{t('barbers.today')}</span>
                  </div>

                  <div className="barber-admin-actions">
                    <button
                      type="button"
                      className="barber-admin-icon-button"
                      aria-label={t('barbers.editBarber', { name: barber.name })}
                      onClick={() => openEditModal(barber)}
                    >
                      <PencilIcon />
                    </button>
                    <button
                      type="button"
                      className="barber-admin-icon-button"
                      aria-label={t('barbers.deleteBarber', { name: barber.name })}
                      onClick={() => handleDelete(barber)}
                    >
                      <TrashIcon />
                    </button>
                    <button
                      type="button"
                      className={`barber-admin-icon-button${expandedBarberId === barber.id ? ' barber-admin-icon-button-open' : ''}`}
                      aria-label={
                        expandedBarberId === barber.id
                          ? t('barbers.closeBarber', { name: barber.name })
                          : t('barbers.openBarber', { name: barber.name })
                      }
                      onClick={() => toggleExpanded(barber.id)}
                    >
                      <ChevronIcon />
                    </button>
                  </div>
                </div>
              </div>

              {expandedBarberId === barber.id ? (
                <div className="barber-admin-details">
                  <div className="barber-admin-detail-block">
                    <span className="barber-admin-detail-label">{t('barbers.bioLabel')}</span>
                    <p>{barber.bio || t('barbers.noBio')}</p>
                  </div>
                  {barber.address ? (
                    <div className="barber-admin-detail-block">
                      <span className="barber-admin-detail-label">{t('booking.address')}</span>
                      <p>{barber.address}</p>
                      {mapsUrl ? (
                        <a href={mapsUrl} target="_blank" rel="noreferrer" className="barber-admin-map-link">
                          {t('barbers.openInMaps')}
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                  <div className="barber-admin-detail-grid">
                    <div className="barber-admin-detail-stat">
                      <span>{t('barbers.totalBookingsLabel')}</span>
                      <strong>{barber.totalBookings || 0}</strong>
                    </div>
                    <div className="barber-admin-detail-stat">
                      <span>{t('barbers.todayLabel')}</span>
                      <strong>{barber.todayBookings || 0}</strong>
                    </div>
                    <div className="barber-admin-detail-stat">
                      <span>{t('barbers.accentLabel')}</span>
                      <strong>{barber.accent}</strong>
                    </div>
                    <div className="barber-admin-detail-stat">
                      <span>{t('barbers.initialsLabel')}</span>
                      <strong>{barber.initials}</strong>
                    </div>
                  </div>
                </div>
              ) : null}
            </article>
          )})}
        </section>
      ) : null}

      {isModalOpen ? (
        <div className="barber-drawer-backdrop" role="presentation" onClick={closeModal}>
          <section
            className="barber-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-barber-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="barber-drawer-heading">
              <div>
                <h2 id="add-barber-title">{editingBarberId ? t('barbers.editTitle') : t('barbers.addTitle')}</h2>
                <p>{editingBarberId ? t('barbers.editDescription') : t('barbers.addDescription')}</p>
              </div>
              <button type="button" className="barber-drawer-close" onClick={closeModal} aria-label={t('barbers.cancel')}>
                ×
              </button>
            </div>

            <form className="barber-drawer-form" onSubmit={handleSubmit}>
              <div className="barber-drawer-body">
                <label className="barber-field">
                  <span>{t('barbers.fullName')}</span>
                  <input name="name" value={form.name} onChange={handleChange} placeholder="Kai Thompson" required />
                </label>

                <label className="barber-field">
                  <span>{t('barbers.email')}</span>
                  <input name="email" type="email" value={form.email} onChange={handleChange} placeholder={t('barbers.emailPlaceholder')} required />
                </label>

                <label className="barber-field">
                  <span>{editingBarberId ? t('barbers.passwordOptional') : t('barbers.password')}</span>
                  <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder={t('barbers.passwordPlaceholder')}
                    required={!editingBarberId}
                  />
                  {editingBarberId ? <small className="barber-field-hint">{t('barbers.passwordOptionalHint')}</small> : null}
                </label>

                <label className="barber-field">
                  <span>{t('barbers.experience')}</span>
                  <input
                    name="experience"
                    value={form.experience}
                    onChange={handleChange}
                    placeholder={t('barbers.experiencePlaceholder')}
                  />
                </label>

                <label className="barber-field">
                  <span>{t('barbers.image')}</span>
                  <input name="image" type="file" accept="image/*" onChange={handleImageChange} />
                  <small className="barber-field-hint">{t('barbers.imageHint')}</small>
                </label>

                {imagePreview ? (
                  <div className="barber-image-preview">
                    <img src={imagePreview} alt={form.name || 'preview'} />
                  </div>
                ) : null}

                {submitError ? <p className="barber-form-error">{submitError}</p> : null}
              </div>

              <div className="barber-drawer-actions">
                <button type="button" className="barber-form-secondary" onClick={closeModal} disabled={isSubmitting}>
                  {t('barbers.cancel')}
                </button>
                <button type="submit" className="barber-form-primary" disabled={isSubmitting}>
                  {isSubmitting ? t('barbers.saving') : editingBarberId ? t('barbers.updateBarber') : t('barbers.saveBarber')}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </AdminLayout>
  )
}

export default BarbersPage
