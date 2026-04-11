import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import ConfirmModal from './ConfirmModal'

// ── Icons ─────────────────────────────────────────────────────────────────────
const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
)

const ChevronDown = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

const SettingsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

const SecurityIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
)

const SignOutIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
)

const ChevronRight = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)

// ── Default avatar (no photo) ─────────────────────────────────────────────────
const DefaultAvatar = ({ initial }) => (
  <div style={{
    width: 30,
    height: 30,
    borderRadius: '50%',
    background: 'var(--color-accent-dim)',
    border: '1.5px solid var(--color-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 700,
    color: 'var(--color-accent)',
    flexShrink: 0,
  }}>
    {initial}
  </div>
)

// ── Component ─────────────────────────────────────────────────────────────────
export default function AuthButton({ className = '' }) {
  const { user, signInWithGoogle, signOut } = useAuth()
  const [avatarError, setAvatarError]         = useState(false)
  const [dropdownOpen, setDropdownOpen]       = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const wrapperRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [dropdownOpen])

  // ── Signed-in state ──────────────────────────────────────────────────────
  if (user) {
    const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Account'
    const initial     = user.email?.[0]?.toUpperCase() || 'U'
    const hasAvatar   = user.user_metadata?.avatar_url && !avatarError

    return (
      <>
        <div ref={wrapperRef} style={{ position: 'relative' }} className={className}>
          {/* ── Trigger button ── */}
          <button
            onClick={() => setDropdownOpen((o) => !o)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              padding: '4px 10px 4px 4px',
              borderRadius: '40px',
              background: dropdownOpen ? 'var(--color-bg-card)' : 'transparent',
              border: `1px solid ${dropdownOpen ? 'var(--color-border-hover)' : 'var(--color-border)'}`,
              cursor: 'pointer',
              transition: 'all var(--duration-fast)',
            }}
            onMouseEnter={e => {
              if (!dropdownOpen) {
                e.currentTarget.style.background = 'var(--color-bg-card)'
                e.currentTarget.style.borderColor = 'var(--color-border-hover)'
              }
            }}
            onMouseLeave={e => {
              if (!dropdownOpen) {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.borderColor = 'var(--color-border)'
              }
            }}
          >
            {/* Avatar with lock badge */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              {hasAvatar ? (
                <img
                  src={user.user_metadata.avatar_url}
                  alt=""
                  style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover', display: 'block' }}
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <DefaultAvatar initial={initial} />
              )}
              {/* Lock badge */}
              <div style={{
                position: 'absolute',
                bottom: -2,
                right: -2,
                width: 13,
                height: 13,
                borderRadius: '50%',
                background: 'var(--color-accent)',
                border: '1.5px solid var(--color-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <svg width="7" height="7" viewBox="0 0 24 24" fill="var(--color-bg)">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
                </svg>
              </div>
            </div>

            {/* Name — desktop only */}
            <span
              className="hidden sm:inline"
              style={{
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--color-text-secondary)',
                maxWidth: '120px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {displayName}
            </span>

            <span className="hidden sm:inline" style={{ color: 'var(--color-text-muted)', transition: `transform var(--duration-fast)`, transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              <ChevronDown />
            </span>
          </button>

          {/* ── Dropdown menu ── */}
          {dropdownOpen && (
            <div
              className="hidden sm:block"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '240px',
                background: 'var(--color-bg-elevated)',
                border: '1px solid var(--color-border)',
                borderRadius: '14px',
                boxShadow: '0 16px 48px rgba(0, 0, 0, 0.5)',
                overflow: 'hidden',
                zIndex: 200,
                animation: 'fadeUp 150ms var(--ease-out) both',
              }}
            >
              {/* User header */}
              <div style={{
                padding: '16px',
                borderBottom: '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}>
                {hasAvatar ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt=""
                    style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                  />
                ) : (
                  <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: 'var(--color-accent-dim)',
                    border: '2px solid var(--color-accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '15px',
                    fontWeight: 700,
                    color: 'var(--color-accent)',
                    flexShrink: 0,
                  }}>
                    {initial}
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: '14px', margin: 0, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {displayName}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.email}
                  </p>
                  {/* Secured tag */}
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    marginTop: '5px',
                    padding: '1px 7px',
                    borderRadius: '20px',
                    background: 'var(--color-accent-dim)',
                    border: '1px solid rgba(201, 165, 46, 0.2)',
                    color: 'var(--color-accent)',
                    fontSize: '9px',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}>
                    <svg width="7" height="7" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                    Verified account
                  </div>
                </div>
              </div>

              {/* Menu items */}
              <div style={{ padding: '6px' }}>
                {[
                  { icon: <SettingsIcon />, label: 'Account Settings', disabled: true },
                  { icon: <SecurityIcon />, label: 'Security & Privacy', disabled: true },
                ].map((item) => (
                  <button
                    key={item.label}
                    disabled={item.disabled}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: 'none',
                      border: 'none',
                      fontSize: '13px',
                      color: 'var(--color-text-muted)',
                      cursor: 'default',
                      opacity: 0.5,
                      textAlign: 'left',
                      fontFamily: 'var(--font-body)',
                    }}
                  >
                    <span>{item.icon}</span>
                    <span style={{ flex: 1 }}>{item.label}</span>
                    <span style={{ opacity: 0.5 }}><ChevronRight /></span>
                  </button>
                ))}

                {/* Divider */}
                <div style={{ height: 1, background: 'var(--color-border)', margin: '6px 0' }} />

                {/* Sign out */}
                <button
                  onClick={() => { setDropdownOpen(false); setShowLogoutConfirm(true) }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: 'none',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#e05c4c',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'var(--font-body)',
                    transition: 'background var(--duration-fast)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(196, 74, 58, 0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  <SignOutIcon />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>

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

  // ── Signed-out state ─────────────────────────────────────────────────────
  return (
    <button
      onClick={signInWithGoogle}
      className={className}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 18px',
        borderRadius: '40px',
        background: 'var(--color-text)',
        color: 'var(--color-bg)',
        fontWeight: 600,
        fontSize: '14px',
        letterSpacing: '-0.01em',
        border: 'none',
        cursor: 'pointer',
        transition: 'background var(--duration-fast), transform var(--duration-fast)',
        flexShrink: 0,
      }}
      onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-accent)'; e.currentTarget.style.color = 'var(--color-bg)' }}
      onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-text)'; e.currentTarget.style.color = 'var(--color-bg)' }}
    >
      <GoogleIcon />
      <span className="hidden sm:inline">Continue with Google</span>
      <span className="sm:hidden">Sign in</span>
    </button>
  )
}
