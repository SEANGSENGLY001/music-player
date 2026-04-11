import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useLibrary } from '../hooks/useLibrary'
import SongList from '../components/SongList'
import Player from '../components/Player'
import AddSongModal from '../components/AddSongModal'

// ── Icons ─────────────────────────────────────────────────────────────────────
const PlusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

const ShieldCheckIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
)

const CalendarIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
)

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(isoString) {
  if (!isoString) return null
  const d = new Date(isoString)
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function LibraryPage() {
  const { user, loading: authLoading } = useAuth()
  const { songs, loading, addSong, trashSong } = useLibrary()
  const [currentSong, setCurrentSong] = useState(null)
  const [isPlaying,   setIsPlaying]   = useState(false)
  const [showModal,   setShowModal]   = useState(false)

  if (authLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--color-bg)' }}>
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

  const handlePlay = (song) => {
    if (currentSong?.id === song.id) return
    setCurrentSong(song)
    setIsPlaying(true)
  }

  const handleDelete = async (id) => {
    if (currentSong?.id === id) setCurrentSong(null)
    await trashSong(id)
  }

  const handleAdd = async (data) => {
    await addSong(data)
    setShowModal(false)
  }

  const lastUpdated = songs[0]?.created_at ? formatDate(songs[0].created_at) : null

  // FAB bottom: above bottom nav (mobile) + above player if playing
  const fabBottomMobile = currentSong ? 210 : 80

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--color-bg)',
      paddingTop: 'var(--navbar-h)',
      // Bottom padding: account for player + bottom nav (mobile) or player (desktop)
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }}>

        {/* ── Collection header ── */}
        <header
          className="fade-in"
          style={{
            padding: '24px 0 8px',
            borderBottom: '1px solid var(--color-border)',
            marginBottom: '0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                <h1 style={{
                  fontWeight: 700,
                  fontSize: 'clamp(1.5rem, 4vw, 2rem)',
                  letterSpacing: '-0.03em',
                  color: 'var(--color-text)',
                  margin: 0,
                  lineHeight: 1.1,
                }}>
                  My Collection
                </h1>

                {/* Verified badge */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 9px',
                  borderRadius: '20px',
                  background: 'var(--color-accent-dim)',
                  border: '1px solid rgba(201, 165, 46, 0.25)',
                  color: 'var(--color-accent)',
                  fontSize: '11px',
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  flexShrink: 0,
                }}>
                  <ShieldCheckIcon />
                  Verified
                </div>
              </div>

              {/* Track count + last updated */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                  {loading ? '—' : `${songs.length} ${songs.length === 1 ? 'track' : 'tracks'}`}
                </span>
                {!loading && lastUpdated && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '12px',
                    color: 'var(--color-text-muted)',
                  }}>
                    <CalendarIcon />
                    Updated {lastUpdated}
                  </span>
                )}
              </div>
            </div>

            {/* Desktop Add button */}
            <button
              onClick={() => setShowModal(true)}
              className="hidden sm:flex"
              style={{
                alignItems: 'center',
                gap: '7px',
                padding: '10px 20px',
                background: 'var(--color-accent)',
                color: 'var(--color-bg)',
                border: 'none',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                flexShrink: 0,
                fontFamily: 'var(--font-body)',
                transition: 'background var(--duration-fast), transform var(--duration-fast)',
                letterSpacing: '-0.01em',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-accent-hover)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-accent)'; e.currentTarget.style.transform = 'translateY(0)' }}
            >
              <PlusIcon />
              Add track
            </button>
          </div>
        </header>

        {/* ── Song list (sticky search + sort toolbar inside) ── */}
        <div style={{
          paddingBottom: currentSong
            ? '200px'   // player (mobile: ~130px above bottom-nav) + desktop player
            : '80px',
        }}>
          <SongList
            songs={songs}
            loading={loading}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlay={handlePlay}
            onTrash={handleDelete}
            onAddClick={() => setShowModal(true)}
          />
        </div>
      </div>

      {/* ── Floating "+" button — mobile only, above bottom nav ── */}
      <button
        onClick={() => setShowModal(true)}
        className="sm:hidden"
        style={{
          position: 'fixed',
          right: 18,
          bottom: fabBottomMobile,
          zIndex: 51,
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: 'var(--color-accent)',
          color: 'var(--color-bg)',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(201, 165, 46, 0.35), 0 2px 8px rgba(0,0,0,0.4)',
          cursor: 'pointer',
          transition: 'bottom var(--duration-normal) var(--ease-out), transform var(--duration-fast), background var(--duration-fast)',
          fontFamily: 'var(--font-body)',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-accent-hover)'; e.currentTarget.style.transform = 'scale(1.06)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-accent)'; e.currentTarget.style.transform = 'scale(1)' }}
        aria-label="Add track"
      >
        <PlusIcon />
      </button>

      {/* ── Player ── */}
      <Player
        currentSong={currentSong}
        songs={songs}
        onSongChange={setCurrentSong}
      />

      {/* ── Add Song Modal ── */}
      {showModal && (
        <AddSongModal
          onAdd={handleAdd}
          onClose={() => setShowModal(false)}
          existingSongs={songs}
        />
      )}
    </div>
  )
}
