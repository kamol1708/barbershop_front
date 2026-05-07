import { useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import BookingPage from './booking/BookingPage.jsx'
import BookingSelectPage from './booking/BookingSelectPage.jsx'
import AdminBookingsPage from './bookings/AdminBookingsPage.jsx'
import BarbersPage from './barbers/BarbersPage.jsx'
import BarberAuthPage from './barber/BarberAuthPage.jsx'
import BarberBookingsPage from './barber/BarberBookingsPage.jsx'
import CustomerAuthPage from './customer/CustomerAuthPage.jsx'
import CustomerBookingsPage from './customer/CustomerBookingsPage.jsx'
import DashboardPage from './dashboard/DashboardPage.jsx'
import { readAdminSession } from './lib/adminSession.js'
import { readBarberSession } from './lib/barberSession.js'
import LoginPage from './login/LoginPage.jsx'
import MobileBarberAuthPage from './mobile/MobileBarberAuthPage.jsx'
import MobileBookingPage from './mobile/MobileBookingPage.jsx'
import MobileCustomerAuthPage from './mobile/MobileCustomerAuthPage.jsx'
import MobileHomePage from './mobile/MobileHomePage.jsx'
import RoleSelectPage from './portal/RoleSelectPage.jsx'
import { ThemeContext, applyTheme, readThemePreference, saveThemePreference } from './lib/theme.js'
import './App.css'

function RequireAdminRoute() {
  const location = useLocation()
  const session = readAdminSession()

  if (!session?.token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

function RequireBarberRoute() {
  const location = useLocation()
  const session = readBarberSession()

  if (!session?.token) {
    return <Navigate to="/barber/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}

function App() {
  const [theme, setTheme] = useState(() => readThemePreference())

  useEffect(() => {
    applyTheme(theme)
    saveThemePreference(theme)
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <Routes>
        <Route path="/" element={<RoleSelectPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAdminRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/barbers" element={<BarbersPage />} />
          <Route path="/dashboard/bookings" element={<AdminBookingsPage />} />
        </Route>
        <Route path="/barber/login" element={<BarberAuthPage />} />
        <Route element={<RequireBarberRoute />}>
          <Route path="/barber/bookings" element={<BarberBookingsPage />} />
        </Route>
        <Route path="/customer/login" element={<CustomerAuthPage />} />
        <Route path="/mobile" element={<MobileHomePage />} />
        <Route path="/mobile/customer/login" element={<MobileCustomerAuthPage />} />
        <Route path="/mobile/barber/login" element={<MobileBarberAuthPage />} />
        <Route path="/mobile/booking/:barberId" element={<MobileBookingPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/booking/my-bookings" element={<CustomerBookingsPage />} />
        <Route path="/booking/:barberId" element={<BookingSelectPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeContext.Provider>
  )
}

export default App
