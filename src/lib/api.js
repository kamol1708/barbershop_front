import { readAdminSession } from './adminSession.js'
import { readBarberSession } from './barberSession.js'
import { normalizeBookingStatus } from './bookingStatus.js'
import { readCustomerSession } from './customerSession.js'

const apiOrigin = import.meta.env.VITE_API_ORIGIN?.replace(/\/$/, '')
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '')
const localhostFallback =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://127.0.0.1:8000/api'
    : null

const API_BASES = [
  apiBaseUrl,
  apiOrigin ? `${apiOrigin}/api` : null,
  '/api',
  localhostFallback,
].filter(Boolean)

const memoryCache = new Map()
const pendingRequests = new Map()

function cloneData(data) {
  if (typeof structuredClone === 'function') {
    return structuredClone(data)
  }
  return JSON.parse(JSON.stringify(data))
}

const API_CACHE_VERSION = 'v2'

function getStorageKey(path) {
  return `barbershop_api_cache:${API_CACHE_VERSION}:${path}`
}

function readCachedResponse(path, ttlMs) {
  const now = Date.now()
  const memoryEntry = memoryCache.get(path)
  if (memoryEntry && memoryEntry.expiresAt > now) {
    return cloneData(memoryEntry.data)
  }

  if (typeof window === 'undefined') {
    return null
  }

  try {
    const rawValue = window.sessionStorage.getItem(getStorageKey(path))
    if (!rawValue) {
      return null
    }

    const parsedValue = JSON.parse(rawValue)
    if (!parsedValue?.expiresAt || parsedValue.expiresAt <= now) {
      window.sessionStorage.removeItem(getStorageKey(path))
      return null
    }

    memoryCache.set(path, parsedValue)
    return cloneData(parsedValue.data)
  } catch {
    return null
  }
}

function writeCachedResponse(path, ttlMs, data) {
  const entry = {
    data: cloneData(data),
    expiresAt: Date.now() + ttlMs,
  }

  memoryCache.set(path, entry)

  if (typeof window === 'undefined') {
    return
  }

  try {
    window.sessionStorage.setItem(getStorageKey(path), JSON.stringify(entry))
  } catch {
    // Ignore cache storage errors.
  }
}

function clearCachedResponses(prefixes) {
  const activePrefixes = prefixes.filter(Boolean)

  for (const key of [...memoryCache.keys()]) {
    if (activePrefixes.some((prefix) => key.startsWith(prefix))) {
      memoryCache.delete(key)
      pendingRequests.delete(key)
    }
  }

  if (typeof window === 'undefined') {
    return
  }

  try {
    for (const storageKey of Object.keys(window.sessionStorage)) {
      if (!storageKey.startsWith('barbershop_api_cache:')) {
        continue
      }

      const path = storageKey.replace(/^barbershop_api_cache:[^:]+:/, '')
      if (activePrefixes.some((prefix) => path.startsWith(prefix))) {
        window.sessionStorage.removeItem(storageKey)
      }
    }
  } catch {
    // Ignore storage access issues.
  }
}

function buildAuthHeaders(role = 'auto') {
  const adminSession = readAdminSession()
  const barberSession = readBarberSession()
  const customerSession = readCustomerSession()

  if ((role === 'admin' || role === 'auto') && adminSession?.token) {
    return { Authorization: `Bearer ${adminSession.token}` }
  }

  if ((role === 'barber' || role === 'auto') && barberSession?.token) {
    return { Authorization: `Bearer ${barberSession.token}` }
  }

  if ((role === 'user' || role === 'auto') && customerSession?.token) {
    return { Authorization: `Bearer ${customerSession.token}` }
  }

  return {}
}

async function request(path, options = {}, config = {}) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  const method = (options.method || 'GET').toUpperCase()
  const baseHeaders = isFormData ? {} : { 'Content-Type': 'application/json' }
  const requestOptions = {
    headers: {
      ...baseHeaders,
      ...(options.headers || {}),
    },
    ...options,
  }
  const cacheTtlMs = method === 'GET' ? config.cacheTtlMs || 0 : 0

  if (cacheTtlMs > 0) {
    const cachedResponse = readCachedResponse(path, cacheTtlMs)
    if (cachedResponse) {
      return cachedResponse
    }

    if (pendingRequests.has(path)) {
      return pendingRequests.get(path)
    }
  }

  let lastError = null
  const performRequest = (async () => {
    for (const apiBase of API_BASES) {
      try {
        const response = await fetch(`${apiBase}${path}`, requestOptions)
        const isJson = response.headers.get('content-type')?.includes('application/json')
        const data = isJson ? await response.json() : null
        const detailMessage =
          typeof data?.detail === 'string'
            ? data.detail
            : Array.isArray(data?.detail)
              ? data.detail.map((item) => item?.msg).filter(Boolean).join(', ')
              : null

        if (!response.ok) {
          throw new Error(data?.message || detailMessage || 'Request failed')
        }

        if (cacheTtlMs > 0) {
          writeCachedResponse(path, cacheTtlMs, data)
        }

        return data
      } catch (error) {
        lastError = error

        if (error instanceof Error && error.message !== 'Failed to fetch') {
          throw error
        }
      }
    }

    throw new Error(lastError?.message === 'Failed to fetch' ? 'Backend bilan ulanish amalga oshmadi. Backend server ishlab turganini tekshiring.' : lastError?.message || 'Request failed')
  })()

  if (cacheTtlMs > 0) {
    pendingRequests.set(path, performRequest)
  }

  try {
    return await performRequest
  } finally {
    if (cacheTtlMs > 0) {
      pendingRequests.delete(path)
    }
  }
}

function adminLogin(credentials) {
  return request('/admin/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

function barberLogin(credentials) {
  return request('/barbers/auth', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

function userAuth(payload) {
  return request('/users/auth', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

function getUser(userId) {
  return request(`/users/${userId}`, {}, { cacheTtlMs: 60_000 })
}

function getUserBookings(userId, options = {}) {
  return request(`/users/${userId}/bookings`, {}, { cacheTtlMs: options.cacheTtlMs ?? 0 })
}

function getBarbers() {
  return request('/barbers', {}, { cacheTtlMs: 60_000 })
}

function getBarber(barberId) {
  return request(`/barbers/${barberId}`, {}, { cacheTtlMs: 60_000 })
}

function getBarberBookings(barberId, options = {}) {
  return request(
    `/barbers/${barberId}/bookings`,
    { headers: buildAuthHeaders('barber') },
    { cacheTtlMs: options.cacheTtlMs ?? 0 },
  )
}

function getBarberSlots(barberId) {
  return request(`/barbers/${barberId}/slots`, {}, { cacheTtlMs: 15_000 })
}

function createBooking(payload) {
  return request('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  }).then((data) => {
    clearCachedResponses(['/bookings', `/barbers/${payload.barberId}/slots`, '/users/'])
    return data
  })
}

function getBookings(options = {}) {
  return request(
    '/bookings',
    { headers: buildAuthHeaders('admin') },
    { cacheTtlMs: options.cacheTtlMs ?? 0 },
  )
}

function updateBookingStatus(bookingId, status) {
  const normalizedStatus = normalizeBookingStatus(status)
  return request(`/bookings/${bookingId}/status`, {
    method: 'PUT',
    headers: buildAuthHeaders('auto'),
    body: JSON.stringify({ status: normalizedStatus }),
  }).then((data) => {
    clearCachedResponses(['/bookings', '/users/', '/barbers/'])
    return data
  })
}

function cancelUserBooking(bookingId) {
  return request(`/bookings/${bookingId}/status`, {
    method: 'PUT',
    headers: buildAuthHeaders('user'),
    body: JSON.stringify({ status: 'cancelled' }),
  }).then((data) => {
    clearCachedResponses(['/bookings', '/users/', '/barbers/'])
    return data
  })
}

function createBarber(payload) {
  return request('/barbers', {
    method: 'POST',
    body: payload,
  }).then((data) => {
    clearCachedResponses(['/barbers'])
    return data
  })
}

function updateBarber(barberId, payload) {
  return request(`/barbers/${barberId}`, {
    method: 'PUT',
    body: payload,
  }).then((data) => {
    clearCachedResponses(['/barbers'])
    return data
  })
}

function deleteBarber(barberId) {
  return request(`/barbers/${barberId}`, {
    method: 'DELETE',
  })
    .then((data) => {
      clearCachedResponses(['/barbers', '/bookings', '/users/'])
      return data
    })
}

function getUserTelegramConnect(userId) {
  return request(`/users/${userId}/telegram/connect`, {
    headers: buildAuthHeaders('user'),
  })
}

function getBarberTelegramConnect(barberId) {
  return request(`/barbers/${barberId}/telegram/connect`, {
    headers: buildAuthHeaders('barber'),
  })
}

function sendBarberTelegramPromotion(barberId, payload) {
  return request(`/barbers/${barberId}/telegram/promotions`, {
    method: 'POST',
    headers: buildAuthHeaders('barber'),
    body: JSON.stringify(payload),
  })
}

function subscribeToBookingEvents({ onMessage, onStatusChange } = {}) {
  if (typeof window === 'undefined') {
    return () => {}
  }

  const apiOriginCandidate = apiOrigin || API_BASES.find((base) => base.startsWith('http'))
  const websocketBase = (apiOriginCandidate || window.location.origin)
    .replace(/\/api$/, '')
    .replace(/^http:/, 'ws:')
    .replace(/^https:/, 'wss:')
  let socket = null
  let reconnectTimer = null
  let isClosedManually = false

  const connect = () => {
    onStatusChange?.('connecting')
    socket = new WebSocket(`${websocketBase}/ws/bookings`)

    socket.onopen = () => {
      onStatusChange?.('connected')
    }

    socket.onclose = () => {
      onStatusChange?.('disconnected')
      if (!isClosedManually) {
        reconnectTimer = window.setTimeout(connect, 2000)
      }
    }

    socket.onerror = () => {
      onStatusChange?.('error')
    }

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        onMessage?.(payload)
      } catch {
        // Ignore malformed socket messages.
      }
    }
  }

  connect()

  return () => {
    isClosedManually = true
    if (reconnectTimer) {
      window.clearTimeout(reconnectTimer)
    }
    socket?.close()
  }
}

export {
  adminLogin,
  barberLogin,
  cancelUserBooking,
  createBarber,
  createBooking,
  deleteBarber,
  getBarber,
  getBarberBookings,
  getBarberSlots,
  getBarberTelegramConnect,
  getBarbers,
  getBookings,
  getUser,
  getUserBookings,
  getUserTelegramConnect,
  sendBarberTelegramPromotion,
  subscribeToBookingEvents,
  updateBookingStatus,
  updateBarber,
  userAuth,
}
