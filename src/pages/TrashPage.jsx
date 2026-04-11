import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useTrash } from '../hooks/useLibrary'
import ConfirmModal from '../components/ConfirmModal'

// ── Icons ─────────────────────────────────────────────────────────────────────
const TrashBinIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
)

const RestoreIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
)

const DeleteIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M9 6V4h6v2" />
  </svg>
)

// ── Skeleton row ──────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      background: 'var(--color-bg-card)',
      border: '1px solid var(--color-border)',
      borderRadius: '12px',
      padding: '12px 16px',
    }}>
      <div className="skeleton" style={{ width: 52, height: 52, borderRadius: 8, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton" style={{ height: 14, width: '65%', marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 11, width: '40%', marginBottom: 6 }} />
        <div className="skeleton" style={{ height: 10, width: '25%' }} />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <div className="skeleton" style={{ width: 80, height: 34, borderRadius: 8 }} />
        <div className="skeleton" style={{ width: 100, height: 34, borderRadius: 8 }} />
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function TrashPage() {
  const { user, loading: authLoading } = useAuth()
  const { trashedSongs, loading, restoreSong, permanentlyDelete, daysRemaining } = useTrash()
  const [confirmDelete, setConfirmDelete] = useState(null)

  if (authLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{
          width: 32, height: 32,
          border: '2px solid var(--color-accent)',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (!user) return <Navigate to="/" replace />

  const handleRestore = async (id) => {
    try { await restoreSong(id) } catch {}
  }

  const handlePermanentDelete = async () => {
    if (!confirmDelete) return
    try { await permanentlyDelete(confirmDelete.id) } catch {}
    setConfirmDelete(null)
  }

  const urgencyColor = (days) => {
    if (days <= 1) return '#e74c3c'
    if (days <= 4) return '#e67e22'
    return 'var(--color-text-muted)'
  }

  const urgencyBg = (days) => {
    if (days <= 1) return 'rgba(231, 76, 60, 0.08)'
    if (days <= 4) return 'rgba(230, 126, 34, 0.08)'
    return 'transparent'
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--color-bg)',
      paddingTop: 'var(--navbar-h)',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }}>

        {/* ── Header ── */}
        <header
          className="fade-in"
          style={{
            padding: '24px 0 20px',
            borderBottom: '1px solid var(--color-border)',
            marginBottom: '24px',
          }}
        >
          <p style={{
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--color-text-muted)',
            margin: '0 0 8px',
          }}>
            Recently Deleted
          </p>
          <h1 style={{
            fontWeight: 700,
            fontSize: 'clamp(1.5rem, 4vw, 2rem)',
            letterSpacing: '-0.03em',
            color: 'var(--color-text)',
            margin: '0 0 8px',
            lineHeight: 1.1,
          }}>
            Trash
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
            Tracks are permanently deleted after 10 days.
          </p>
        </header>

        {/* ── Loading ── */}
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)}
          </div>
        )}

        {/* ── Empty state ── */}
        {!loading && trashedSongs.length === 0 && (
          <div
            className="fade-in"
            style={{
              textAlign: 'center',
              padding: '56px 24px',
              border: '1px dashed var(--color-border)',
              borderRadius: '16px',
              background: 'var(--color-bg-elevated)',
            }}
          >
            <div style={{ color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <TrashBinIcon />
            </div>
            <p style={{ fontWeight: 600, fontSize: '17px', color: 'var(--color-text)', margin: '0 0 8px' }}>
              Trash is empty
            </p>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
              Deleted tracks appear here for 10 days before being removed forever.
            </p>
          </div>
        )}

        {/* ── Trashed songs ── */}
        {!loading && trashedSongs.length > 0 && (
          <div
            className="fade-in"
            style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '80px' }}
          >
            {trashedSongs.map((song, i) => {
              const days = daysRemaining(song.deleted_at)
              const expiring = days <= 4

              return (
                <div
                  key={song.id}
                  className="fade-in"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    background: expiring ? urgencyBg(days) : 'var(--color-bg-card)',
                    border: `1px solid ${expiring ? (days <= 1 ? 'rgba(231,76,60,0.3)' : 'rgba(230,126,34,0.3)') : 'var(--color-border)'}`,
                    borderRadius: '12px',
                    padding: '12px 16px',
                    animationDelay: `${i * 50}ms`,
                    transition: 'border-color var(--duration-fast)',
                  }}
                >
                  {/* Thumbnail */}
                  <img
                    src={song.thumbnail}
                    alt={song.title}
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: '8px',
                      objectFit: 'cover',
                      flexShrink: 0,
                      opacity: 0.65,
                      filter: 'grayscale(50%)',
                    }}
                  />

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                      fontWeight: 500,
                      fontSize: '14px',
                      color: 'var(--color-text)',
                      margin: 0,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {song.title}
                    </p>
                    <p style={{
                      fontSize: '12px',
                      color: 'var(--color-text-secondary)',
                      margin: '3px 0 4px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {song.author_name}
                    </p>
                    <p style={{
                      fontSize: '11px',
                      color: urgencyColor(days),
                      margin: 0,
                      fontWeight: days <= 1 ? 700 : days <= 4 ? 600 : 400,
                    }}>
                      {days === 0 ? 'Deletes today' : `${days} day${days === 1 ? '' : 's'} remaining`}
                    </p>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                    <button
                      onClick={() => handleRestore(song.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 13px',
                        background: 'transparent',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 500,
                        color: 'var(--color-accent)',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        fontFamily: 'var(--font-body)',
                        transition: 'border-color var(--duration-fast), background var(--duration-fast)',
                        minHeight: 36,
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-accent-dim)'; e.currentTarget.style.borderColor = 'rgba(201, 165, 46, 0.4)' }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--color-border)' }}
                    >
                      <RestoreIcon />
                      <span className="hidden sm:inline">Restore</span>
                    </button>

                    <button
                      onClick={() => setConfirmDelete(song)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 13px',
                        background: 'transparent',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 500,
                        color: 'var(--color-text-muted)',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        fontFamily: 'var(--font-body)',
                        transition: 'border-color var(--duration-fast), background var(--duration-fast), color var(--duration-fast)',
                        minHeight: 36,
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(196, 74, 58, 0.1)'; e.currentTarget.style.borderColor = 'rgba(196, 74, 58, 0.4)'; e.currentTarget.style.color = '#e05c4c' }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.color = 'var(--color-text-muted)' }}
                    >
                      <DeleteIcon />
                      <span className="hidden sm:inline">Delete forever</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Permanent delete confirmation ── */}
      {confirmDelete && (
        <ConfirmModal
          title="Delete forever?"
          message={
            <>
              <strong style={{ color: 'var(--color-text)' }}>{confirmDelete.title}</strong>
              {' '}will be permanently removed and cannot be recovered.
            </>
          }
          confirmLabel="Delete forever"
          confirmDanger
          onConfirm={handlePermanentDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  )
}
