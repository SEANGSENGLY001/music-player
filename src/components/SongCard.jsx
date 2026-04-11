import { useState, useRef, useEffect } from 'react'

// ── Icons ─────────────────────────────────────────────────────────────────────
const PlayIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z" />
  </svg>
)

const PauseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
  </svg>
)

const DotsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="5" r="2" />
    <circle cx="12" cy="12" r="2" />
    <circle cx="12" cy="19" r="2" />
  </svg>
)

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
)

const PlayMenuIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z" />
  </svg>
)

// ── Waveform animation (now-playing) ─────────────────────────────────────────
const Waveform = () => (
  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: 14 }}>
    {[4, 7, 5, 10, 7].map((h, i) => (
      <span
        key={i}
        style={{
          width: 2,
          height: h,
          borderRadius: 2,
          background: 'var(--color-accent)',
          animation: 'skeleton-shimmer 0s',  // override — use keyframes below
          animationName: 'wave',
          animationDuration: `${0.5 + i * 0.1}s`,
          animationTimingFunction: 'ease-in-out',
          animationIterationCount: 'infinite',
          animationDirection: 'alternate',
        }}
      />
    ))}
    <style>{`
      @keyframes wave {
        from { transform: scaleY(0.4); }
        to   { transform: scaleY(1); }
      }
    `}</style>
  </div>
)

// ── 3-dot context menu ────────────────────────────────────────────────────────
function ContextMenu({ onPlay, onTrash, isActive, isPlaying, onClose, anchorRef }) {
  const menuRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target) &&
          anchorRef.current && !anchorRef.current.contains(e.target)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('touchstart', handler)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('touchstart', handler)
    }
  }, [onClose, anchorRef])

  return (
    <div
      ref={menuRef}
      style={{
        position: 'absolute',
        top: '100%',
        right: 0,
        marginTop: 4,
        width: 160,
        background: 'var(--color-bg-elevated)',
        border: '1px solid var(--color-border)',
        borderRadius: '10px',
        boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
        zIndex: 200,
        overflow: 'hidden',
        animation: 'fadeUp 120ms var(--ease-out) both',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => { onPlay(); onClose() }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          width: '100%',
          padding: '10px 14px',
          background: 'none',
          border: 'none',
          fontSize: '13px',
          fontWeight: 500,
          color: isActive ? 'var(--color-accent)' : 'var(--color-text)',
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: 'var(--font-body)',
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
        onClick={() => { onTrash(); onClose() }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          width: '100%',
          padding: '10px 14px',
          background: 'none',
          border: 'none',
          fontSize: '13px',
          fontWeight: 500,
          color: 'var(--color-error)',
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: 'var(--font-body)',
          transition: 'background var(--duration-fast)',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(196, 74, 58, 0.08)'}
        onMouseLeave={e => e.currentTarget.style.background = 'none'}
      >
        <TrashIcon />
        Move to trash
      </button>
    </div>
  )
}

// ── SongCard ──────────────────────────────────────────────────────────────────
export default function SongCard({ song, isPlaying, isActive, onPlay, onTrash }) {
  const [menuOpen, setMenuOpen]     = useState(false)
  const [imgError, setImgError]     = useState(false)
  const dotsRef                     = useRef(null)

  const handleDotsClick = (e) => {
    e.stopPropagation()
    setMenuOpen((o) => !o)
  }

  return (
    <div
      className="fade-in"
      style={{
        position: 'relative',
        borderRadius: '12px',
        overflow: 'visible',
      }}
    >
      {/* ── Card shell ── NOTE: no overflow:hidden here so dropdown menus aren't clipped */}
      <div
        style={{
          borderRadius: '12px',
          background: isActive ? 'var(--color-bg-card-hover)' : 'var(--color-bg-card)',
          border: `1px solid ${isActive ? 'var(--color-accent)' : 'var(--color-border)'}`,
          cursor: 'pointer',
          transition: 'border-color var(--duration-fast), background var(--duration-fast), box-shadow var(--duration-fast)',
          boxShadow: isActive ? '0 0 0 1px var(--color-accent-dim)' : 'none',
        }}
        onMouseEnter={e => {
          if (!isActive) {
            e.currentTarget.style.borderColor = 'var(--color-border-hover)'
            e.currentTarget.style.background  = 'var(--color-bg-card-hover)'
          }
        }}
        onMouseLeave={e => {
          if (!isActive) {
            e.currentTarget.style.borderColor = 'var(--color-border)'
            e.currentTarget.style.background  = 'var(--color-bg-card)'
          }
        }}
        onClick={onPlay}
      >
        {/* ════════════════════════════════════════════════
            MOBILE layout  (< sm)  — horizontal list row
            sm+ layout             — vertical grid card
        ════════════════════════════════════════════════ */}

        {/* ── Thumbnail ── */}
        {/* sm+: full-width aspect-video on top — clip top corners to match card radius */}
        <div
          className="hidden sm:block"
          style={{ position: 'relative', aspectRatio: '16/9', background: 'var(--color-bg-elevated)', overflow: 'hidden', borderRadius: '11px 11px 0 0' }}
        >
          {!imgError ? (
            <img
              src={song.thumbnail}
              alt={song.title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform var(--duration-slow)',
                transform: isActive ? 'scale(1.03)' : 'scale(1)',
              }}
              onError={() => setImgError(true)}
            />
          ) : (
            <div style={{
              width: '100%', height: '100%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--color-text-muted)',
            }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" opacity="0.4">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
              </svg>
            </div>
          )}

          {/* Play overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.45)',
            opacity: isActive ? 1 : 0,
            transition: 'opacity var(--duration-normal)',
          }}
          className="group-overlay"
          >
            <div style={{
              width: 40, height: 40,
              borderRadius: '50%',
              background: isActive ? 'var(--color-accent)' : 'rgba(255,255,255,0.9)',
              color: 'var(--color-bg)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'transform var(--duration-fast)',
            }}>
              {isPlaying && isActive ? <PauseIcon /> : <PlayIcon />}
            </div>
          </div>

          {/* Waveform — now playing */}
          {isActive && isPlaying && (
            <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(0,0,0,0.6)', borderRadius: 6, padding: '4px 6px' }}>
              <Waveform />
            </div>
          )}

          {/* Hover overlay for desktop */}
          <style>{`
            .song-card-wrap:hover .group-overlay { opacity: 1 !important; }
          `}</style>
        </div>

        {/* ── Mobile horizontal row ── */}
        <div className="flex sm:hidden" style={{ alignItems: 'center', gap: '12px', padding: '12px' }}>
          {/* Thumbnail */}
          <div style={{ position: 'relative', width: 56, height: 56, borderRadius: '8px', overflow: 'hidden', flexShrink: 0, background: 'var(--color-bg-elevated)' }}>
            {!imgError ? (
              <img src={song.thumbnail} alt={song.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={() => setImgError(true)} />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" opacity="0.5"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
              </div>
            )}
            {/* Playing indicator on mobile */}
            {isActive && isPlaying && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Waveform />
              </div>
            )}
            {/* Play icon overlay on mobile */}
            {!isActive && (
              <div style={{
                position: 'absolute', inset: 0,
                background: 'rgba(0,0,0,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: 0,
                transition: 'opacity var(--duration-fast)',
              }}
              className="mobile-play-overlay"
              >
                <PlayIcon />
              </div>
            )}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              fontWeight: 500,
              fontSize: '14px',
              color: isActive ? 'var(--color-accent)' : 'var(--color-text)',
              margin: 0,
              lineHeight: 1.3,
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}>
              {song.title}
            </p>
            <p style={{
              fontSize: '12px',
              color: 'var(--color-text-secondary)',
              margin: '3px 0 0',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {song.author_name}
            </p>
          </div>

          {/* 3-dot button (mobile) */}
          <div style={{ position: 'relative', flexShrink: 0 }} ref={dotsRef}>
            <button
              onClick={handleDotsClick}
              style={{
                width: 36, height: 36,
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--color-text-muted)',
                background: menuOpen ? 'var(--color-bg-card-hover)' : 'none',
                transition: 'background var(--duration-fast), color var(--duration-fast)',
              }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-text)'; e.currentTarget.style.background = 'var(--color-bg-card-hover)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-muted)'; e.currentTarget.style.background = menuOpen ? 'var(--color-bg-card-hover)' : 'none' }}
              aria-label="More options"
            >
              <DotsIcon />
            </button>
            {menuOpen && (
              <ContextMenu
                onPlay={onPlay}
                onTrash={onTrash}
                isActive={isActive}
                isPlaying={isPlaying}
                onClose={() => setMenuOpen(false)}
                anchorRef={dotsRef}
              />
            )}
          </div>
        </div>

        {/* ── Desktop card info ── */}
        <div
          className="hidden sm:flex"
          style={{ padding: '10px 12px', alignItems: 'flex-start', gap: '8px' }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              fontWeight: 500,
              fontSize: '13px',
              color: isActive ? 'var(--color-accent)' : 'var(--color-text)',
              margin: 0,
              lineHeight: 1.35,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              transition: 'color var(--duration-fast)',
            }}>
              {song.title}
            </p>
            <p style={{
              fontSize: '11px',
              color: 'var(--color-text-secondary)',
              margin: '4px 0 0',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {song.author_name}
            </p>
          </div>

          {/* 3-dot button (desktop) */}
          <div style={{ position: 'relative', flexShrink: 0 }} ref={dotsRef}>
            <button
              onClick={handleDotsClick}
              style={{
                width: 28, height: 28,
                borderRadius: '6px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--color-text-muted)',
                background: menuOpen ? 'var(--color-bg-elevated)' : 'none',
                transition: 'background var(--duration-fast), color var(--duration-fast)',
                opacity: menuOpen ? 1 : 0,
              }}
              className="dots-btn"
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-text)'; e.currentTarget.style.background = 'var(--color-bg-elevated)'; e.currentTarget.style.opacity = '1' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-muted)'; e.currentTarget.style.background = menuOpen ? 'var(--color-bg-elevated)' : 'none'; e.currentTarget.style.opacity = menuOpen ? '1' : '0' }}
              aria-label="More options"
            >
              <DotsIcon />
            </button>
            {menuOpen && (
              <ContextMenu
                onPlay={onPlay}
                onTrash={onTrash}
                isActive={isActive}
                isPlaying={isPlaying}
                onClose={() => setMenuOpen(false)}
                anchorRef={dotsRef}
              />
            )}
          </div>
        </div>
      </div>

      {/* Show dots on card hover (desktop) */}
      <style>{`
        .song-card-wrap:hover .dots-btn {
          opacity: 1 !important;
        }
      `}</style>
    </div>
  )
}
