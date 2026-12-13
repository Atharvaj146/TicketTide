import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { Layout, RequireAuth } from './components/Layout'
import { AdminPage } from './pages/AdminPage'
import { AuthPage } from './pages/AuthPage'
import { EventsPage } from './pages/EventsPage'
import { MyBookingsPage } from './pages/MyBookingsPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/" element={<RequireAuth><EventsPage /></RequireAuth>} />
            <Route path="/bookings" element={<RequireAuth><MyBookingsPage /></RequireAuth>} />
            <Route path="/admin" element={<RequireAuth adminOnly><AdminPage /></RequireAuth>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
