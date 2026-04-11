import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import ConfirmModal from './ConfirmModal'

// ── Icons ────────────────────────────────────────────────────────────────────
const CollectionIcon = ({ filled }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke={filled ? 'none' : 'currentColor'} strokeWidth="1.8">
    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
  </svg>
)

const LibraryIcon = ({ filled }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1" fill={filled ? 'currentColor' : 'none'} />
    <rect x="14" y="3" width="7" height="7" rx="1" fill={filled ? 'currentColor' : 'none'} />
    <rect x="14" y="14" width="7" height="7" rx="1" fill={filled ? 'currentColor' : 'none'} />
    <rect x="3" y="14" width="7" height="7" rx="1" fill={filled ? 'currentColor' : 'none'} />
  </svg>
)

const TrashIcon = ({ filled }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" fill={filled ? 'currentColor' : 'none'} />
    <path d="M9 6V4h6v2" />
  </svg>
)

const ProfileIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)

const SignOutIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
)

const SettingsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

const SecurityIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
)

const ChevronRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)

// ── Component ─────────────────────────────────────────────────────────────────
export default function BottomNav() {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const [showProfileSheet, setShowProfileSheet] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  if (!user) return null

  const path = location.pathname
  const isLibrary = path === '/collection'
  const isTrash   = path === '/trash'

  const navItems = [
    {
      id: 'collection',
      label: 'Collection',
      icon: (active) => <CollectionIcon filled={active} />,
      to: '/collection',
      active: isLibrary,
    },
    {
      id: 'library',
      label: 'Library',
      icon: (active) => <LibraryIcon filled={active} />,
      to: '/collection',
      active: false,
    },
    {
      id: 'trash',
      label: 'Trash',
      icon: (active) => <TrashIcon filled={active} />,
      to: '/trash',
      active: isTrash,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: () => <ProfileIcon />,
      to: null,
      active: false,
      onClick: () => setShowProfileSheet(true),
    },
  ]

  return (
    <>
      {/* ── Nav bar ── */}
      <nav
        className="sm:hidden"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          background: 'rgba(22, 27, 39, 0.97)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'stretch',
          height: 'var(--bottom-nav-h)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        {navItems.map((item) => {
          const El = item.to ? Link : 'button'
          const elProps = item.to ? { to: item.to } : { onClick: item.onClick }

          return (
            <El
              key={item.id}
              {...elProps}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                color: item.active ? 'var(--color-accent)' : 'var(--color-text-muted)',
                transition: 'color var(--duration-fast)',
                minHeight: '44px',
                padding: '8px 4px',
                fontFamily: 'var(--font-body)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                textDecoration: 'none',
              }}
            >
              <span style={{
                transition: 'transform var(--duration-fast)',
                transform: item.active ? 'scale(1.12)' : 'scale(1)',
              }}>
                {item.icon(item.active)}
              </span>
              <span style={{
                fontSize: '10px',
                fontWeight: item.active ? 600 : 400,
                letterSpacing: '0.03em',
                lineHeight: 1,
              }}>
                {item.label}
              </span>
            </El>
          )
        })}
      </nav>

      {/* ── Profile bottom sheet ── */}
      {showProfileSheet && (
        <div
          onClick={(e) => e.target === e.currentTarget && setShowProfileSheet(false)}
          className="sm:hidden"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(13, 17, 23, 0.75)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'flex-end',
          }}
        >
          <div
            className="slide-up"
            style={{
              width: '100%',
              background: 'var(--color-bg-elevated)',
              borderRadius: '20px 20px 0 0',
              border: '1px solid var(--color-border)',
              borderBottom: 'none',
              padding: '0 20px',
              paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 0px))',
            }}
          >
            {/* Drag handle */}
            <div style={{ display: 'flex', justifyContent: 'center', padding: '14px 0 20px' }}>
              <div style={{
                width: 40,
                height: 4,
                borderRadius: 2,
                background: 'var(--color-border)',
              }} />
            </div>

            {/* User info */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              marginBottom: '24px',
              padding: '16px',
              background: 'var(--color-bg-card)',
              borderRadius: '14px',
              border: '1px solid var(--color-border)',
            }}>
              {user.user_metadata?.avatar_url ? (
                <img
                  src={user.user_metadata.avatar_url}
                  alt=""
                  style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
              ) : (
                <div style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: 'var(--color-accent-dim)',
                  border: '2px solid var(--color-accent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: 700,
                  color: 'var(--color-accent)',
                  flexShrink: 0,
                }}>
                  {user.email?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <p style={{
                  fontWeight: 600,
                  fontSize: '15px',
                  margin: 0,
                  color: 'var(--color-text)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'}
                </p>
                <p style={{
                  fontSize: '13px',
                  color: 'var(--color-text-muted)',
                  margin: '3px 0 0',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {user.email}
                </p>
                {/* Secured badge */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  marginTop: '6px',
                  padding: '2px 8px',
                  borderRadius: '20px',
                  background: 'var(--color-accent-dim)',
                  border: '1px solid rgba(201, 165, 46, 0.25)',
                  color: 'var(--color-accent)',
                  fontSize: '10px',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  Secured
                </div>
              </div>
            </div>

            {/* Menu items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              {[
                { icon: <SettingsIcon />, label: 'Account Settings' },
                { icon: <SecurityIcon />, label: 'Security & Privacy' },
              ].map((item) => (
                <button
                  key={item.label}
                  disabled
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    background: 'var(--color-bg-card)',
                    border: '1px solid var(--color-border)',
                    fontSize: '14px',
                    color: 'var(--color-text-muted)',
                    cursor: 'default',
                    width: '100%',
                    textAlign: 'left',
                    fontFamily: 'var(--font-body)',
                    opacity: 0.55,
                  }}
                >
                  <span style={{ color: 'var(--color-text-secondary)', flexShrink: 0 }}>{item.icon}</span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  <span style={{ color: 'var(--color-text-muted)' }}><ChevronRight /></span>
                </button>
              ))}
            </div>

            {/* Sign out */}
            <button
              onClick={() => { setShowProfileSheet(false); setShowLogoutConfirm(true) }}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '12px',
                background: 'rgba(196, 74, 58, 0.08)',
                border: '1px solid rgba(196, 74, 58, 0.25)',
                color: '#e05c4c',
                fontSize: '14px',
                fontWeight: 600,
                fontFamily: 'var(--font-body)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'background var(--duration-fast)',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(196, 74, 58, 0.15)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(196, 74, 58, 0.08)'}
            >
              <SignOutIcon />
              Sign out
            </button>
          </div>
        </div>
      )}

      {/* ── Logout confirmation ── */}
      {showLogoutConfirm && (
        <ConfirmModal
          title="Sign out?"
          message="You'll need to sign in again with Google to access your library."
          confirmLabel="Sign out"
          confirmDanger
          onConfirm={() => { setShowLogoutConfirm(false); signOut() }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}
    </>
  )
}
