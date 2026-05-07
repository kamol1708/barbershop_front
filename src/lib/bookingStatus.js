export const BOOKING_STATUS = Object.freeze({
  PENDING: 'pending',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
})

const STATUS_ALIASES = Object.freeze({
  pending: BOOKING_STATUS.PENDING,
  kutilmoqda: BOOKING_STATUS.PENDING,
  kutilayotgan: BOOKING_STATUS.PENDING,
  kutilyotgan: BOOKING_STATUS.PENDING,
  completed: BOOKING_STATUS.COMPLETED,
  complete: BOOKING_STATUS.COMPLETED,
  tugallandi: BOOKING_STATUS.COMPLETED,
  tugallangan: BOOKING_STATUS.COMPLETED,
  cancelled: BOOKING_STATUS.CANCELLED,
  canceled: BOOKING_STATUS.CANCELLED,
  cancel: BOOKING_STATUS.CANCELLED,
  bekor: BOOKING_STATUS.CANCELLED,
  'bekor qilindi': BOOKING_STATUS.CANCELLED,
  'bekor qilingan': BOOKING_STATUS.CANCELLED,
})

export function normalizeBookingStatus(status) {
  if (typeof status !== 'string') {
    return status
  }

  const normalized = status.trim().toLowerCase().replace(/\s+/g, ' ')
  return STATUS_ALIASES[normalized] || normalized
}

export function isPendingBookingStatus(status) {
  return normalizeBookingStatus(status) === BOOKING_STATUS.PENDING
}
