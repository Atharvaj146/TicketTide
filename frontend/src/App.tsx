import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { AppShell, RequireAuth } from './components/layout/AppShell'
import { AdminPage } from './pages/AdminPage'
import { CheckInPage } from './pages/CheckInPage'
import { AuthPage } from './pages/AuthPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { DiscoverPage } from './pages/DiscoverPage'
import { EventDetailPage } from './pages/EventDetailPage'
import { HomePage } from './pages/HomePage'
import { MyTicketsPage } from './pages/MyTicketsPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/events" element={<RequireAuth><DiscoverPage /></RequireAuth>} />
            <Route path="/events/:id" element={<RequireAuth><EventDetailPage /></RequireAuth>} />
            <Route path="/checkout/:id" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
            <Route path="/bookings" element={<RequireAuth><MyTicketsPage /></RequireAuth>} />
            <Route path="/admin" element={<RequireAuth adminOnly><main className="mx-auto max-w-7xl px-5 pt-32 sm:px-8"><AdminPage /></main></RequireAuth>} />
            <Route path="/admin/check-in" element={<RequireAuth adminOnly><CheckInPage /></RequireAuth>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
