import { useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmModal from './ConfirmModal'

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

const PlayIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
)

// Derive cover from first song (sorted by position)
function getCover(playlist) {
  const sorted = [...(playlist.playlist_songs ?? [])]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
  return sorted[0]?.songs?.thumbnail ?? null
}

// Gradient placeholder based on playlist name initial
function GradientCover({ name }) {
  const colors = [
    ['#1a2a4a', '#2a4a8a'],
    ['#2a1a4a', '#6a2a9a'],
    ['#1a3a2a', '#2a7a5a'],
    ['#3a2a1a', '#8a5a2a'],
    ['#3a1a1a', '#8a2a2a'],
  ]
  const idx = (name?.charCodeAt(0) ?? 0) % colors.length
  const [from, to] = colors[idx]

  return (
    <div style={{
      width: '100%', height: '100%',
      background: `linear-gradient(135deg, ${from}, ${to})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" strokeLinecap="round">
        <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" />
        <line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
      </svg>
    </div>
  )
}

export default function PlaylistCard({ playlist, onDelete }) {
  const [menuOpen,         setMenuOpen]         = useState(false)
  const [confirmDelete,    setConfirmDelete]    = useState(false)
  const [hovered,          setHovered]          = useState(false)

  const cover     = getCover(playlist)
  const songCount = playlist.playlist_songs?.length ?? 0

  const handleDelete = async () => {
    setConfirmDelete(false)
    await onDelete(playlist.id)
  }

  return (
    <>
      <div
        className="fade-in"
        style={{ position: 'relative' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); setMenuOpen(false) }}
      >
        <Link
          to={`/playlists/${playlist.id}`}
          style={{
            display: 'block',
            borderRadius: '12px',
            overflow: 'hidden',
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            textDecoration: 'none',
            transition: 'border-color var(--duration-fast), background var(--duration-fast), transform var(--duration-fast)',
            transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
          }}
          style={{
            display: 'block',
            borderRadius: '12px',
            background: hovered ? 'var(--color-bg-card-hover)' : 'var(--color-bg-card)',
            border: `1px solid ${hovered ? 'var(--color-border-hover)' : 'var(--color-border)'}`,
            textDecoration: 'none',
            transition: 'border-color var(--duration-fast), background var(--duration-fast)',
          }}
        >
          {/* Cover image */}
          <div style={{ position: 'relative', aspectRatio: '1/1', overflow: 'hidden', borderRadius: '11px 11px 0 0' }}>
            {cover
              ? <img src={cover} alt={playlist.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform var(--duration-slow)', transform: hovered ? 'scale(1.05)' : 'scale(1)' }} />
              : <GradientCover name={playlist.name} />
            }

            {/* Play button overlay */}
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(0,0,0,0.4)',
              opacity: hovered ? 1 : 0,
              transition: 'opacity var(--duration-normal)',
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: '50%',
                background: 'var(--color-accent)',
                color: 'var(--color-bg)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transform: hovered ? 'scale(1)' : 'scale(0.8)',
                transition: 'transform var(--duration-normal)',
              }}>
                <PlayIcon />
              </div>
            </div>
          </div>

          {/* Info */}
          <div style={{ padding: '10px 12px 12px' }}>
            <p style={{
              fontWeight: 600, fontSize: '14px', color: 'var(--color-text)',
              margin: 0, lineHeight: 1.3,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {playlist.name}
            </p>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: '4px 0 0' }}>
              {songCount} {songCount === 1 ? 'track' : 'tracks'}
            </p>
          </div>
        </Link>

        {/* 3-dot menu button (appears on hover) */}
        <div style={{ position: 'absolute', top: 8, right: 8 }}>
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen((o) => !o) }}
            style={{
              width: 30, height: 30, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: menuOpen ? 'rgba(13,17,23,0.85)' : 'rgba(13,17,23,0.65)',
              backdropFilter: 'blur(4px)',
              color: 'var(--color-text)',
              opacity: hovered || menuOpen ? 1 : 0,
              transition: 'opacity var(--duration-fast), background var(--duration-fast)',
              border: 'none', cursor: 'pointer',
            }}
          >
            <DotsIcon />
          </button>

          {menuOpen && (
            <div style={{
              position: 'absolute',
              top: '100%', right: 0,
              marginTop: 4,
              width: 160,
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: '10px',
              boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
              zIndex: 200,
              overflow: 'hidden',
              animation: 'fadeUp 120ms var(--ease-out) both',
            }}>
              <button
                onClick={(e) => { e.stopPropagation(); setMenuOpen(false); setConfirmDelete(true) }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  width: '100%', padding: '11px 14px',
                  background: 'none', border: 'none',
                  fontSize: '13px', fontWeight: 500,
                  color: 'var(--color-error)',
                  cursor: 'pointer', fontFamily: 'var(--font-body)',
                  transition: 'background var(--duration-fast)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,74,58,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <TrashIcon />
                Delete playlist
              </button>
            </div>
          )}
        </div>
      </div>

      {confirmDelete && (
        <ConfirmModal
          title="Delete playlist?"
          message={<>Remove <strong style={{ color: 'var(--color-text)' }}>{playlist.name}</strong>? The songs in it will not be deleted.</>}
          confirmLabel="Delete"
          confirmDanger
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  )
}
