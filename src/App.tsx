import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { I18nProvider } from './lib/i18n'
import { AuthProvider } from './lib/auth'
import { ToastProvider } from './components/UI'
import { Protected } from './components/Protected'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import { Login, Register } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Writer from './pages/Writer'
import Templates from './pages/Templates'
import ImageTools from './pages/ImageTools'
import Planner from './pages/Planner'
import Library from './pages/Library'
import Admin from './pages/Admin'
import Settings from './pages/Settings'

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <ToastProvider>
          <HashRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/app"
                element={
                  <Protected>
                    <Layout />
                  </Protected>
                }
              >
                <Route index element={<Navigate to="/app/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="writer" element={<Writer />} />
                <Route path="templates" element={<Templates />} />
                <Route path="images" element={<ImageTools />} />
                <Route path="planner" element={<Planner />} />
                <Route path="library" element={<Library />} />
                <Route path="admin" element={<Admin />} />
                <Route path="settings" element={<Settings />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </HashRouter>
        </ToastProvider>
      </AuthProvider>
    </I18nProvider>
  )
}
