import { useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { usePlaylistDetail } from '../hooks/usePlaylists'
import Player from '../components/Player'

// ── Icons ─────────────────────────────────────────────────────────────────────
const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)

const PlayIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
)

const DotsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
  </svg>
)

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M9 6V4h6v2" />
  </svg>
)

const PlayMenuIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
)

const MusicIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" opacity="0.4">
    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
  </svg>
)

const EmptyIcon = () => (
  <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round">
    <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
)

// ── Waveform ──────────────────────────────────────────────────────────────────
const Waveform = () => (
  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: 14 }}>
    {[4, 7, 5, 10, 7].map((h, i) => (
      <span key={i} style={{
        width: 2, height: h, borderRadius: 2,
        background: 'var(--color-accent)',
        animationName: 'wave',
        animationDuration: `${0.5 + i * 0.1}s`,
        animationTimingFunction: 'ease-in-out',
        animationIterationCount: 'infinite',
        animationDirection: 'alternate',
      }} />
    ))}
    <style>{`@keyframes wave { from { transform: scaleY(0.4); } to { transform: scaleY(1); } }`}</style>
  </div>
)

// ── Song row context menu ─────────────────────────────────────────────────────
function SongMenu({ onPlay, onRemove, isActive, isPlaying, onClose }) {
  return (
    <div
      style={{
        position: 'absolute', top: '100%', right: 0, marginTop: 4,
        width: 180,
        background: 'var(--color-bg-elevated)',
        border: '1px solid var(--color-border)',
        borderRadius: '10px',
        boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
        zIndex: 200, overflow: 'hidden',
        animation: 'fadeUp 120ms var(--ease-out) both',
      }}
      onClick={e => e.stopPropagation()}
    >
      <button
        onClick={() => { onPlay(); onClose() }}
        style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          width: '100%', padding: '10px 14px',
          background: 'none', border: 'none',
          fontSize: '13px', fontWeight: 500,
          color: isActive ? 'var(--color-accent)' : 'var(--color-text)',
          cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-body)',
          transition: 'background var(--duration-fast)',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-bg-card)'}
        onMouseLeave={e => e.currentTarget.style.background = 'none'}
      >
        <PlayMenuIcon />
        {isActive && isPlaying ? 'Now playing' : 'Play'}
      </button>
      <div style={{ height: 1, background: 'var(--color-border)', margin: '0 10px' }} />
      <button
        onClick={() => { onRemove(); onClose() }}
        style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          width: '100%', padding: '10px 14px',
          background: 'none', border: 'none',
          fontSize: '13px', fontWeight: 500,
          color: 'var(--color-error)',
          cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-body)',
          transition: 'background var(--duration-fast)',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,74,58,0.08)'}
        onMouseLeave={e => e.currentTarget.style.background = 'none'}
      >
        <TrashIcon />
        Remove from playlist
      </button>
    </div>
  )
}

// ── Skeleton row ─────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0' }}>
      <div className="skeleton" style={{ width: 48, height: 48, borderRadius: '8px', flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton" style={{ height: 13, width: '60%', marginBottom: 6 }} />
        <div className="skeleton" style={{ height: 11, width: '35%' }} />
      </div>
    </div>
  )
}

// ── Song row ──────────────────────────────────────────────────────────────────
function SongRow({ song, index, isActive, isPlaying, onPlay, onRemove }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [hovered,  setHovered]  = useState(false)

  return (
    <div
      className="fade-in"
      style={{
        position: 'relative',
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '8px 12px',
        borderRadius: '10px',
        cursor: 'pointer',
        background: isActive ? 'var(--color-bg-card-hover)' : hovered ? 'var(--color-bg-card)' : 'transparent',
        border: `1px solid ${isActive ? 'var(--color-accent)' : 'transparent'}`,
        transition: 'background var(--duration-fast), border-color var(--duration-fast)',
        animationDelay: `${Math.min(index * 30, 200)}ms`,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setMenuOpen(false) }}
      onClick={onPlay}
    >
      {/* Track number / waveform */}
      <div style={{
        width: 20, flexShrink: 0, textAlign: 'center',
        fontSize: '12px', color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
        fontWeight: 500,
      }}>
        {isActive && isPlaying ? <Waveform /> : index + 1}
      </div>

      {/* Thumbnail */}
      <div style={{
        width: 48, height: 48, borderRadius: '8px', flexShrink: 0,
        overflow: 'hidden', background: 'var(--color-bg-elevated)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {!imgError ? (
          <img
            src={song.thumbnail}
            alt={song.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={() => setImgError(true)}
          />
        ) : (
          <MusicIcon />
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontWeight: 500, fontSize: '14px',
          color: isActive ? 'var(--color-accent)' : 'var(--color-text)',
          margin: 0, lineHeight: 1.3,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          transition: 'color var(--duration-fast)',
        }}>
          {song.title}
        </p>
        <p style={{
          fontSize: '12px', color: 'var(--color-text-secondary)',
          margin: '3px 0 0',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {song.author_name}
        </p>
      </div>

      {/* 3-dot menu */}
      <div
        style={{ position: 'relative', flexShrink: 0 }}
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={e => { e.stopPropagation(); setMenuOpen(o => !o) }}
          style={{
            width: 32, height: 32, borderRadius: '6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--color-text-muted)',
            background: menuOpen ? 'var(--color-bg-elevated)' : 'none',
            opacity: hovered || menuOpen ? 1 : 0,
            transition: 'opacity var(--duration-fast), background var(--duration-fast)',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-text)'; e.currentTarget.style.background = 'var(--color-bg-elevated)' }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-muted)'; e.currentTarget.style.background = menuOpen ? 'var(--color-bg-elevated)' : 'none' }}
          aria-label="More options"
        >
          <DotsIcon />
        </button>
        {menuOpen && (
          <SongMenu
            onPlay={onPlay}
            onRemove={onRemove}
            isActive={isActive}
            isPlaying={isPlaying}
            onClose={() => setMenuOpen(false)}
          />
        )}
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function PlaylistDetailPage() {
  const { id } = useParams()
  const { user, loading: authLoading } = useAuth()
  const { playlist, songs, loading, removeSong } = usePlaylistDetail(id)
  const [currentSong, setCurrentSong] = useState(null)
  const [isPlaying,   setIsPlaying]   = useState(false)

  if (authLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ width: 32, height: 32, border: '2px solid var(--color-accent)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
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

  const handlePlayAll = () => {
    if (songs.length === 0) return
    setCurrentSong(songs[0])
    setIsPlaying(true)
  }

  const handleRemove = async (songId) => {
    if (currentSong?.id === songId) setCurrentSong(null)
    await removeSong(songId)
  }

  const fabBottom = currentSong ? 210 : 80

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', paddingTop: 'var(--navbar-h)' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 16px' }}>

        {/* ── Header ── */}
        <header className="fade-in" style={{ padding: '20px 0 8px', borderBottom: '1px solid var(--color-border)', marginBottom: '0' }}>
          {/* Back link */}
          <Link
            to="/playlists"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              color: 'var(--color-text-muted)', textDecoration: 'none',
              fontSize: '13px', fontWeight: 500,
              marginBottom: '14px',
              transition: 'color var(--duration-fast)',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
          >
            <BackIcon />
            Playlists
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <h1 style={{
                fontWeight: 700, fontSize: 'clamp(1.4rem, 4vw, 1.9rem)',
                letterSpacing: '-0.03em', color: 'var(--color-text)',
                margin: '0 0 6px', lineHeight: 1.1,
              }}>
                {loading ? <span className="skeleton" style={{ display: 'inline-block', width: 200, height: 28, borderRadius: 6 }} /> : (playlist?.name ?? 'Playlist')}
              </h1>
              <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: 0 }}>
                {loading ? '—' : `${songs.length} ${songs.length === 1 ? 'track' : 'tracks'}`}
              </p>
            </div>

            {/* Play All button */}
            {!loading && songs.length > 0 && (
              <button
                onClick={handlePlayAll}
                style={{
                  display: 'flex', alignItems: 'center', gap: '7px',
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
                <PlayIcon />
                Play All
              </button>
            )}
          </div>
        </header>

        {/* ── Song list ── */}
        <div style={{ paddingTop: '8px', paddingBottom: currentSong ? '200px' : '80px' }}>

          {/* Loading skeletons */}
          {loading && (
            <div>
              {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
            </div>
          )}

          {/* Empty state */}
          {!loading && songs.length === 0 && (
            <div className="fade-in" style={{
              textAlign: 'center', padding: '56px 24px',
              border: '1px dashed var(--color-border)', borderRadius: '16px',
              background: 'var(--color-bg-elevated)', marginTop: '12px',
            }}>
              <div style={{ color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                <EmptyIcon />
              </div>
              <p style={{ fontWeight: 600, fontSize: '17px', color: 'var(--color-text)', margin: '0 0 8px' }}>
                No tracks yet
              </p>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', margin: 0 }}>
                Add songs from your collection using the ⋮ menu
              </p>
            </div>
          )}

          {/* Song rows */}
          {!loading && songs.length > 0 && (
            <div>
              {songs.map((song, i) => (
                <SongRow
                  key={song.id}
                  song={song}
                  index={i}
                  isActive={currentSong?.id === song.id}
                  isPlaying={isPlaying}
                  onPlay={() => handlePlay(song)}
                  onRemove={() => handleRemove(song.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Player ── */}
      <Player
        currentSong={currentSong}
        songs={songs}
        onSongChange={setCurrentSong}
      />
    </div>
  )
}
