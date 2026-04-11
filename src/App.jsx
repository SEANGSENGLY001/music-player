import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import BottomNav from './components/BottomNav'
import LandingPage from './pages/LandingPage'
import LibraryPage from './pages/LibraryPage'
import TrashPage from './pages/TrashPage'
import { useAuth } from './hooks/useAuth'

// ── Close icon for toasts ─────────────────────────────────────────────────────
const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
)

// ── Strip OAuth params from the URL without triggering a reload ───────────────
function useCleanOAuthParams() {
  const [authError, setAuthError] = useState(null)

  useEffect(() => {
    const params   = new URLSearchParams(window.location.search)
    const error    = params.get('error')
    const errorDesc = params.get('error_description')

    if (error) {
      setAuthError('Sign-in failed. Please try again.')
      if (import.meta.env.DEV) {
        console.warn('[dev] OAuth error:', error, errorDesc)
      }
    }

    const oauthParams = ['error', 'error_code', 'error_description', 'code', 'state']
    const hadParams   = oauthParams.some((p) => params.has(p))
    if (hadParams) {
      oauthParams.forEach((p) => params.delete(p))
      const clean  = params.toString()
      const newUrl = window.location.pathname + (clean ? `?${clean}` : '')
      window.history.replaceState({}, '', newUrl)
    }
  }, [])

  return { authError, dismissAuthError: () => setAuthError(null) }
}

// ── App routes ────────────────────────────────────────────────────────────────
function AppRoutes() {
  const { user, loading } = useAuth()
  const { authError, dismissAuthError } = useCleanOAuthParams()

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'var(--color-bg)',
      }}>
        <div style={{
          width: 32,
          height: 32,
          border: '2px solid var(--color-accent)',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Navbar />
      <BottomNav />

      {/* Auth error toast */}
      {authError && (
        <div
          className="fade-in"
          style={{
            position: 'fixed',
            top: 68,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 18px',
            borderRadius: '12px',
            background: 'rgba(196, 74, 58, 0.96)',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            border: '1px solid rgba(255,255,255,0.1)',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ fontSize: '14px', color: '#fff', fontWeight: 500 }}>
            {authError}
          </span>
          <button
            onClick={dismissAuthError}
            style={{
              color: 'rgba(255,255,255,0.7)',
              display: 'flex',
              padding: '2px',
              borderRadius: '50%',
              transition: 'color var(--duration-fast)',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.7)'}
          >
            <CloseIcon />
          </button>
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={user ? <Navigate to="/collection" replace /> : <LandingPage />}
        />
        <Route path="/collection" element={<LibraryPage />} />
        <Route path="/trash"      element={<TrashPage />} />
        <Route path="*"        element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
