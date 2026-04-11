import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import AuthButton from './AuthButton'

const LogoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
  </svg>
)

const LockIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
  </svg>
)

export default function Navbar() {
  const { user } = useAuth()
  const location = useLocation()
  const isHome = location.pathname === '/'
  const isLibrary = location.pathname === '/collection'
  const isTrash   = location.pathname === '/trash'

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        zIndex: 50,
        background: isHome ? 'transparent' : 'rgba(13, 17, 23, 0.94)',
        backdropFilter: isHome ? 'none' : 'blur(20px)',
        WebkitBackdropFilter: isHome ? 'none' : 'blur(20px)',
        borderBottom: `1px solid ${isHome ? 'transparent' : 'var(--color-border)'}`,
        transition: 'background var(--duration-normal), border-color var(--duration-normal)',
      }}
    >
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 16px',
        height: 'var(--navbar-h)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>

        {/* ── Logo ── */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
            flexShrink: 0,
          }}
        >
          <div style={{
            width: 34,
            height: 34,
            borderRadius: '10px',
            background: 'var(--color-accent-dim)',
            border: '1px solid rgba(201, 165, 46, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-accent)',
            flexShrink: 0,
          }}>
            <LogoIcon />
          </div>
          <span style={{
            fontWeight: 700,
            fontSize: '17px',
            letterSpacing: '-0.03em',
            color: 'var(--color-text)',
          }}>
            Musica
          </span>
        </Link>

        {/* ── Desktop nav links (hidden on mobile, shown when authenticated) ── */}
        {user && (
          <div
            className="hidden sm:flex"
            style={{ alignItems: 'center', gap: '4px', marginLeft: '16px' }}
          >
            {[
              { label: 'Collection', to: '/collection', active: isLibrary },
              { label: 'Trash', to: '/trash', active: isTrash },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: item.active ? 500 : 400,
                  color: item.active ? 'var(--color-text)' : 'var(--color-text-secondary)',
                  background: item.active ? 'var(--color-bg-card)' : 'transparent',
                  border: item.active ? '1px solid var(--color-border)' : '1px solid transparent',
                  transition: 'all var(--duration-fast)',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => {
                  if (!item.active) {
                    e.currentTarget.style.color = 'var(--color-text)'
                    e.currentTarget.style.background = 'var(--color-bg-elevated)'
                  }
                }}
                onMouseLeave={e => {
                  if (!item.active) {
                    e.currentTarget.style.color = 'var(--color-text-secondary)'
                    e.currentTarget.style.background = 'transparent'
                  }
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}

        {/* ── Right side: security badge + auth ── */}
        <div style={{
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          {/* Secured badge — desktop only, authenticated */}
          {user && (
            <div
              className="hidden sm:flex"
              style={{
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '20px',
                background: 'var(--color-accent-dim)',
                border: '1px solid rgba(201, 165, 46, 0.2)',
                color: 'var(--color-accent)',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              <LockIcon />
              <span>Secured</span>
            </div>
          )}

          <AuthButton />
        </div>
      </div>
    </nav>
  )
}
