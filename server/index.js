import http from 'node:http'
import { URL } from 'node:url'
import {
  createBooking,
  getBarberById,
  getBarberSlots,
  getBarbers,
  getRecentBookings,
} from './data.js'

const PORT = 3001

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  response.end(JSON.stringify(payload))
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let raw = ''

    request.on('data', (chunk) => {
      raw += chunk
    })

    request.on('end', () => {
      if (!raw) {
        resolve({})
        return
      }

      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Invalid JSON body'))
      }
    })

    request.on('error', reject)
  })
}

const server = http.createServer(async (request, response) => {
  if (!request.url) {
    sendJson(response, 400, { message: 'Missing request URL' })
    return
  }

  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    response.end()
    return
  }

  const url = new URL(request.url, `http://${request.headers.host}`)
  const { pathname } = url

  try {
    if (request.method === 'GET' && pathname === '/api/health') {
      sendJson(response, 200, { ok: true, service: 'barbershop-api' })
      return
    }

    if (request.method === 'POST' && pathname === '/api/admin/login') {
      const body = await readJsonBody(request)

      if (body.username === 'admin' && body.password === 'admin123') {
        sendJson(response, 200, {
          token: 'demo-admin-token',
          user: { username: 'admin', role: 'admin' },
        })
        return
      }

      sendJson(response, 401, { message: 'Invalid username or password' })
      return
    }

    if (request.method === 'GET' && pathname === '/api/barbers') {
      sendJson(response, 200, { barbers: getBarbers() })
      return
    }

    const barberMatch = pathname.match(/^\/api\/barbers\/([^/]+)$/)
    if (request.method === 'GET' && barberMatch) {
      const barber = getBarberById(barberMatch[1])

      if (!barber) {
        sendJson(response, 404, { message: 'Barber not found' })
        return
      }

      sendJson(response, 200, { barber })
      return
    }

    const slotMatch = pathname.match(/^\/api\/barbers\/([^/]+)\/slots$/)
    if (request.method === 'GET' && slotMatch) {
      sendJson(response, 200, { days: getBarberSlots(slotMatch[1]) })
      return
    }

    if (request.method === 'GET' && pathname === '/api/bookings') {
      sendJson(response, 200, { bookings: getRecentBookings() })
      return
    }

    if (request.method === 'POST' && pathname === '/api/bookings') {
      const body = await readJsonBody(request)
      const { barberId, date, time, clientName, phone } = body

      if (!barberId || !date || !time || !clientName || !phone) {
        sendJson(response, 400, { message: 'All booking fields are required' })
        return
      }

      const result = createBooking({ barberId, date, time, clientName, phone })
      if (result.error) {
        sendJson(response, result.status, { message: result.error })
        return
      }

      sendJson(response, result.status, { booking: result.booking })
      return
    }

    sendJson(response, 404, { message: 'Route not found' })
  } catch (error) {
    sendJson(response, 500, { message: error.message || 'Internal server error' })
  }
})

server.listen(PORT, () => {
  console.log(`Barbershop API listening on http://localhost:${PORT}`)
})
