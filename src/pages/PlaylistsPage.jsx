import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { usePlaylists } from '../hooks/usePlaylists'
import PlaylistCard from '../components/PlaylistCard'
import CreatePlaylistModal from '../components/CreatePlaylistModal'

// ── Icons ─────────────────────────────────────────────────────────────────────
const PlusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

const PlaylistEmptyIcon = () => (
  <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round">
    <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
)

// ── Skeleton card ─────────────────────────────────────────────────────────────
function SkeletonPlaylistCard() {
  return (
    <div style={{ borderRadius: '12px', overflow: 'hidden', background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}>
      <div className="skeleton" style={{ width: '100%', paddingTop: '100%' }} />
      <div style={{ padding: '10px 12px 14px' }}>
        <div className="skeleton" style={{ height: 14, width: '70%', marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 11, width: '40%' }} />
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function PlaylistsPage() {
  const { user, loading: authLoading }              = useAuth()
  const { playlists, loading, createPlaylist, deletePlaylist } = usePlaylists()
  const [showCreate, setShowCreate]                 = useState(false)

  if (authLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ width: 32, height: 32, border: '2px solid var(--color-accent)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (!user) return <Navigate to="/" replace />

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', paddingTop: 'var(--navbar-h)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }}>

        {/* ── Header ── */}
        <header className="fade-in" style={{ padding: '24px 0 8px', borderBottom: '1px solid var(--color-border)', marginBottom: '0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <h1 style={{ fontWeight: 700, fontSize: 'clamp(1.5rem, 4vw, 2rem)', letterSpacing: '-0.03em', color: 'var(--color-text)', margin: '0 0 6px', lineHeight: 1.1 }}>
                Playlists
              </h1>
              <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: 0 }}>
                {loading ? '—' : `${playlists.length} ${playlists.length === 1 ? 'playlist' : 'playlists'}`}
              </p>
            </div>

            <button
              onClick={() => setShowCreate(true)}
              className="hidden sm:flex"
              style={{
                alignItems: 'center', gap: '7px',
                padding: '10px 20px',
                background: 'var(--color-accent)', color: 'var(--color-bg)',
                border: 'none', borderRadius: '10px',
                fontSize: '14px', fontWeight: 600,
                cursor: 'pointer', flexShrink: 0,
                fontFamily: 'var(--font-body)',
                transition: 'background var(--duration-fast), transform var(--duration-fast)',
                letterSpacing: '-0.01em',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-accent-hover)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-accent)'; e.currentTarget.style.transform = 'translateY(0)' }}
            >
              <PlusIcon />
              New Playlist
            </button>
          </div>
        </header>

        {/* ── Sticky search spacer (consistent with other pages) ── */}
        <div style={{ height: '12px' }} />

        {/* ── Loading skeletons ── */}
        {loading && (
          <div className="playlist-grid">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonPlaylistCard key={i} />)}
          </div>
        )}

        {/* ── Empty state ── */}
        {!loading && playlists.length === 0 && (
          <div className="fade-in" style={{
            textAlign: 'center', padding: '56px 24px',
            border: '1px dashed var(--color-border)', borderRadius: '16px',
            background: 'var(--color-bg-elevated)',
          }}>
            <div style={{ color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <PlaylistEmptyIcon />
            </div>
            <p style={{ fontWeight: 600, fontSize: '17px', color: 'var(--color-text)', margin: '0 0 8px' }}>
              No playlists yet
            </p>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', margin: '0 0 24px' }}>
              Create a playlist to organise your tracks
            </p>
            <button
              onClick={() => setShowCreate(true)}
              style={{
                padding: '12px 28px',
                background: 'var(--color-accent)', color: 'var(--color-bg)',
                border: 'none', borderRadius: '10px',
                fontSize: '14px', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'var(--font-body)',
                transition: 'background var(--duration-fast)',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-accent-hover)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--color-accent)'}
            >
              Create your first playlist
            </button>
          </div>
        )}

        {/* ── Playlist grid ── */}
        {!loading && playlists.length > 0 && (
          <div className="playlist-grid fade-in" style={{ paddingBottom: '80px' }}>
            {playlists.map((pl, i) => (
              <div key={pl.id} style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}>
                <PlaylistCard playlist={pl} onDelete={deletePlaylist} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── FAB — mobile ── */}
      <button
        onClick={() => setShowCreate(true)}
        className="sm:hidden"
        style={{
          position: 'fixed', right: 18, bottom: 80, zIndex: 51,
          width: 56, height: 56, borderRadius: '50%',
          background: 'var(--color-accent)', color: 'var(--color-bg)',
          border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(201,165,46,0.35), 0 2px 8px rgba(0,0,0,0.4)',
          cursor: 'pointer', fontFamily: 'var(--font-body)',
          transition: 'transform var(--duration-fast), background var(--duration-fast)',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-accent-hover)'; e.currentTarget.style.transform = 'scale(1.06)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-accent)'; e.currentTarget.style.transform = 'scale(1)' }}
        aria-label="New Playlist"
      >
        <PlusIcon />
      </button>

      {/* ── Create modal ── */}
      {showCreate && (
        <CreatePlaylistModal
          onCreate={createPlaylist}
          onClose={() => setShowCreate(false)}
        />
      )}

      <style>{`
        .playlist-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          padding-top: 4px;
        }
        @media (min-width: 480px)  { .playlist-grid { grid-template-columns: repeat(3, 1fr); gap: 14px; } }
        @media (min-width: 768px)  { .playlist-grid { grid-template-columns: repeat(4, 1fr); gap: 16px; } }
        @media (min-width: 1024px) { .playlist-grid { grid-template-columns: repeat(5, 1fr); gap: 18px; } }
      `}</style>
    </div>
  )
}
