const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const barbers = [
  {
    id: 'kai-thompson',
    name: 'Kai Thompson',
    specialty: 'Modern Styles & Texture',
    rating: 4.7,
    experience: '3+ yrs',
    initials: 'K',
    accent: 'graphite',
  },
  {
    id: 'marcus-rivera',
    name: 'Marcus Rivera',
    specialty: 'Fades & Beard Precision',
    rating: 4.9,
    experience: '5+ yrs',
    initials: 'M',
    accent: 'olive',
  },
]

function formatDateKey(date) {
  return date.toISOString().slice(0, 10)
}

function formatDisplayDate(date) {
  return {
    key: formatDateKey(date),
    dayName: DAY_NAMES[date.getDay()],
    monthDay: `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}`,
    label: `${DAY_NAMES[date.getDay()].slice(0, 3)}, ${MONTH_NAMES[date.getMonth()].slice(0, 3)} ${date.getDate()}`,
    fullLabel: `${DAY_NAMES[date.getDay()]}, ${MONTH_NAMES[date.getMonth()]} ${date.getDate()}`,
  }
}

function createSchedule(startDate, pattern) {
  return pattern.map((slots, index) => {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + index)

    return {
      ...formatDisplayDate(date),
      slots: slots.map((slot) => {
        if (typeof slot === 'string') {
          return { time: slot, available: true }
        }

        return {
          time: slot.time,
          available: slot.available,
        }
      }),
    }
  })
}

const today = new Date()
today.setHours(9, 0, 0, 0)

const barberSchedules = {
  'kai-thompson': createSchedule(today, [
    [
      '9:00 AM',
      '9:30 AM',
      { time: '10:00 AM', available: false },
      '10:30 AM',
      '11:00 AM',
      '11:30 AM',
      '12:00 PM',
      { time: '12:30 PM', available: false },
      '1:00 PM',
      '1:30 PM',
      '2:00 PM',
      '2:30 PM',
      '3:00 PM',
      '3:30 PM',
      '4:00 PM',
      '4:30 PM',
      '5:00 PM',
      '5:30 PM',
    ],
    [
      '9:30 AM',
      '10:00 AM',
      '10:30 AM',
      { time: '11:00 AM', available: false },
      '11:30 AM',
      '12:00 PM',
      '1:00 PM',
      '1:30 PM',
      '2:00 PM',
      { time: '3:00 PM', available: false },
      '3:30 PM',
      '4:00 PM',
      '5:00 PM',
    ],
    [
      '9:00 AM',
      '9:30 AM',
      '10:00 AM',
      '11:00 AM',
      '11:30 AM',
      { time: '12:30 PM', available: false },
      '1:00 PM',
      '2:00 PM',
      '2:30 PM',
      '3:30 PM',
      '4:30 PM',
    ],
    [
      '10:00 AM',
      '10:30 AM',
      '11:00 AM',
      '12:00 PM',
      '12:30 PM',
      '1:30 PM',
      { time: '2:00 PM', available: false },
      '3:00 PM',
      '4:00 PM',
      '4:30 PM',
      '5:00 PM',
    ],
  ]),
  'marcus-rivera': createSchedule(today, [
    [
      '9:00 AM',
      { time: '9:30 AM', available: false },
      '10:00 AM',
      '11:00 AM',
      '11:30 AM',
      '12:00 PM',
      '12:30 PM',
      '1:30 PM',
      '2:00 PM',
      '3:00 PM',
      '3:30 PM',
      '4:00 PM',
      '5:00 PM',
    ],
    [
      '9:00 AM',
      '10:00 AM',
      '10:30 AM',
      '11:30 AM',
      { time: '12:00 PM', available: false },
      '1:00 PM',
      '2:00 PM',
      '2:30 PM',
      '3:30 PM',
      '4:30 PM',
    ],
    [
      '9:30 AM',
      '10:00 AM',
      '11:00 AM',
      { time: '11:30 AM', available: false },
      '12:30 PM',
      '1:00 PM',
      '2:30 PM',
      '3:00 PM',
      '4:00 PM',
      '5:30 PM',
    ],
    [
      '9:00 AM',
      '9:30 AM',
      '10:30 AM',
      '11:00 AM',
      '12:00 PM',
      '1:00 PM',
      '1:30 PM',
      { time: '2:30 PM', available: false },
      '3:00 PM',
      '4:00 PM',
      '4:30 PM',
    ],
  ]),
}

const bookings = []

function getBarbers() {
  return barbers
}

function getBarberById(barberId) {
  return barbers.find((barber) => barber.id === barberId) || null
}

function getBarberSlots(barberId) {
  return barberSchedules[barberId] || []
}

function createBooking({ barberId, date, time, clientName, phone }) {
  const barber = getBarberById(barberId)
  if (!barber) {
    return { error: 'Barber not found', status: 404 }
  }

  const schedule = getBarberSlots(barberId)
  const day = schedule.find((entry) => entry.key === date)
  if (!day) {
    return { error: 'Selected date not found', status: 404 }
  }

  const slot = day.slots.find((entry) => entry.time === time)
  if (!slot || !slot.available) {
    return { error: 'Selected time is no longer available', status: 409 }
  }

  slot.available = false

  const booking = {
    id: `BK-${String(bookings.length + 1).padStart(3, '0')}`,
    barberId,
    barberName: barber.name,
    clientName,
    phone,
    date,
    time,
    status: 'pending',
    createdAt: new Date().toISOString(),
  }

  bookings.unshift(booking)

  return { booking, status: 201 }
}

function getRecentBookings() {
  return bookings
}

export {
  createBooking,
  getBarberById,
  getBarberSlots,
  getBarbers,
  getRecentBookings,
}
