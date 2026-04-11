import { useState, useRef, useEffect } from 'react'

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
)

const PlaylistIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
)

export default function CreatePlaylistModal({ onCreate, onClose }) {
  const [name,    setName]    = useState('')
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    // Short delay so the slide-up animation finishes before focusing
    const t = setTimeout(() => inputRef.current?.focus(), 150)
    return () => clearTimeout(t)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) { setError('Please enter a playlist name.'); return }
    setSaving(true)
    setError('')
    try {
      await onCreate(name.trim())
      onClose()
    } catch {
      setError('Could not create playlist. Please try again.')
      setSaving(false)
    }
  }

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        background: 'rgba(13, 17, 23, 0.85)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
      className="sm:items-center sm:px-4"
    >
      <form
        onSubmit={handleSubmit}
        className="slide-up sm:rounded-2xl"
        style={{
          width: '100%',
          maxWidth: 460,
          background: 'var(--color-bg-elevated)',
          border: '1px solid var(--color-border)',
          borderRadius: '20px 20px 0 0',
          boxShadow: '0 -12px 48px rgba(0,0,0,0.55)',
          overflow: 'hidden',
        }}
      >
        {/* Drag handle */}
        <div className="sm:hidden" style={{ display: 'flex', justifyContent: 'center', padding: '14px 0 8px' }}>
          <div style={{ width: 40, height: 4, borderRadius: 2, background: 'var(--color-border)' }} />
        </div>

        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid var(--color-border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '8px',
              background: 'var(--color-accent-dim)',
              border: '1px solid rgba(201,165,46,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--color-accent)',
            }}>
              <PlaylistIcon />
            </div>
            <h2 style={{ fontWeight: 700, fontSize: '16px', letterSpacing: '-0.02em', color: 'var(--color-text)', margin: 0 }}>
              New Playlist
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--color-text-muted)',
              transition: 'background var(--duration-fast), color var(--duration-fast)',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-bg-card)'; e.currentTarget.style.color = 'var(--color-text)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--color-text-muted)' }}
          >
            <CloseIcon />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px 20px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}>
            Playlist name
          </label>
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError('') }}
            placeholder="My playlist"
            maxLength={100}
            style={{
              width: '100%',
              background: 'var(--color-bg-card)',
              border: '1px solid var(--color-border)',
              borderRadius: '10px',
              padding: '13px 14px',
              fontSize: '15px',
              fontWeight: 500,
              color: 'var(--color-text)',
              outline: 'none',
              boxSizing: 'border-box',
              fontFamily: 'var(--font-body)',
              transition: 'border-color var(--duration-fast)',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
            onBlur={e => e.target.style.borderColor = error ? 'var(--color-error)' : 'var(--color-border)'}
          />

          {error && (
            <p style={{ color: 'var(--color-error)', fontSize: '13px', margin: '8px 0 0', padding: '8px 12px', borderRadius: '8px', background: 'rgba(196,74,58,0.08)', border: '1px solid rgba(196,74,58,0.2)' }}>
              {error}
            </p>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: '13px',
                background: 'transparent',
                border: '1px solid var(--color-border)',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: 500,
                color: 'var(--color-text-secondary)',
                cursor: 'pointer',
                fontFamily: 'var(--font-body)',
                transition: 'border-color var(--duration-fast), color var(--duration-fast)',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-border-hover)'; e.currentTarget.style.color = 'var(--color-text)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.color = 'var(--color-text-secondary)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || saving}
              style={{
                flex: 1,
                padding: '13px',
                background: name.trim() && !saving ? 'var(--color-accent)' : 'var(--color-bg-card)',
                border: 'none',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: 700,
                color: name.trim() && !saving ? 'var(--color-bg)' : 'var(--color-text-muted)',
                cursor: !name.trim() || saving ? 'not-allowed' : 'pointer',
                opacity: !name.trim() || saving ? 0.55 : 1,
                fontFamily: 'var(--font-body)',
                transition: 'background var(--duration-fast)',
                letterSpacing: '-0.01em',
              }}
              onMouseEnter={e => { if (name.trim() && !saving) e.currentTarget.style.background = 'var(--color-accent-hover)' }}
              onMouseLeave={e => { if (name.trim() && !saving) e.currentTarget.style.background = 'var(--color-accent)' }}
            >
              {saving ? 'Creating…' : 'Create Playlist'}
            </button>
          </div>
        </div>

        <div className="sm:hidden" style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
      </form>
    </div>
  )
}
