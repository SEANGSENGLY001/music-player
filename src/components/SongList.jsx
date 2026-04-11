import { useState, useMemo } from 'react'
import SongCard from './SongCard'

// ── Icons ─────────────────────────────────────────────────────────────────────
const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.35-4.35" />
  </svg>
)

const SortIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="15" y2="12" />
    <line x1="3" y1="18" x2="9" y2="18" />
  </svg>
)

const MusicIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round">
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
)

const ChevronDown = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

const ClearIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
)

// ── Skeleton card ─────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div style={{
      borderRadius: '12px',
      overflow: 'hidden',
      background: 'var(--color-bg-card)',
      border: '1px solid var(--color-border)',
    }}>
      {/* Thumbnail */}
      <div className="skeleton hidden sm:block" style={{ width: '100%', paddingTop: '56.25%' }} />
      {/* Mobile thumbnail + info */}
      <div className="flex sm:hidden" style={{ alignItems: 'center', gap: '12px', padding: '12px' }}>
        <div className="skeleton" style={{ width: 56, height: 56, borderRadius: 8, flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div className="skeleton" style={{ height: 14, width: '75%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 11, width: '50%' }} />
        </div>
      </div>
      {/* Desktop info */}
      <div className="hidden sm:block" style={{ padding: '10px 12px' }}>
        <div className="skeleton" style={{ height: 13, width: '85%', marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 11, width: '55%' }} />
      </div>
    </div>
  )
}

// ── Sort options ──────────────────────────────────────────────────────────────
const SORT_OPTIONS = [
  { value: 'newest',  label: 'Newest first' },
  { value: 'oldest',  label: 'Oldest first' },
  { value: 'title',   label: 'Title A–Z' },
  { value: 'artist',  label: 'Artist A–Z' },
]

function sortSongs(songs, sortBy) {
  const copy = [...songs]
  switch (sortBy) {
    case 'oldest':  return copy.reverse()
    case 'title':   return copy.sort((a, b) => a.title.localeCompare(b.title))
    case 'artist':  return copy.sort((a, b) => (a.author_name || '').localeCompare(b.author_name || ''))
    default:        return copy  // newest (DB already returns newest first)
  }
}

// ── SongList ──────────────────────────────────────────────────────────────────
export default function SongList({
  songs,
  loading,
  currentSong,
  isPlaying,
  onPlay,
  onTrash,
  onAddClick,
}) {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [sortMenuOpen, setSortMenuOpen] = useState(false)

  const sorted   = useMemo(() => sortSongs(songs, sortBy), [songs, sortBy])
  const filtered = useMemo(() =>
    sorted.filter((s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      (s.author_name || '').toLowerCase().includes(search.toLowerCase())
    ),
    [sorted, search]
  )

  const activeSortLabel = SORT_OPTIONS.find((o) => o.value === sortBy)?.label

  // ── Loading state ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div>
        {/* Toolbar skeleton */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '16px',
          padding: '12px 0',
        }}>
          <div className="skeleton" style={{ flex: 1, height: 40, borderRadius: 10 }} />
          <div className="skeleton" style={{ width: 120, height: 40, borderRadius: 10 }} />
        </div>
        {/* Card skeletons */}
        <div className="song-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>

        <style>{`
          .song-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 10px;
          }
          @media (min-width: 640px) {
            .song-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; }
          }
          @media (min-width: 1024px) {
            .song-grid { grid-template-columns: repeat(3, 1fr); gap: 16px; }
          }
          @media (min-width: 1280px) {
            .song-grid { grid-template-columns: repeat(4, 1fr); gap: 18px; }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div>
      {/* ── Sticky toolbar: search + sort ── */}
      <div style={{
        position: 'sticky',
        top: 'var(--navbar-h)',
        zIndex: 30,
        padding: '10px 0 12px',
        background: 'var(--color-bg)',
        display: 'flex',
        gap: '10px',
        alignItems: 'center',
      }}>
        {/* Search input */}
        <div style={{ position: 'relative', flex: 1 }}>
          <div style={{
            position: 'absolute',
            left: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--color-text-muted)',
            pointerEvents: 'none',
            display: 'flex',
          }}>
            <SearchIcon />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tracks…"
            style={{
              width: '100%',
              background: 'var(--color-bg-card)',
              border: '1px solid var(--color-border)',
              borderRadius: '10px',
              padding: '10px 36px 10px 36px',
              fontSize: '14px',
              color: 'var(--color-text)',
              outline: 'none',
              fontFamily: 'var(--font-body)',
              transition: 'border-color var(--duration-fast)',
              boxSizing: 'border-box',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
          />
          {/* Clear button */}
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)',
                display: 'flex',
                padding: '4px',
                borderRadius: '50%',
                transition: 'color var(--duration-fast)',
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
            >
              <ClearIcon />
            </button>
          )}
        </div>

        {/* Sort dropdown */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <button
            onClick={() => setSortMenuOpen((o) => !o)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 14px',
              background: sortMenuOpen ? 'var(--color-bg-card-hover)' : 'var(--color-bg-card)',
              border: `1px solid ${sortMenuOpen ? 'var(--color-border-hover)' : 'var(--color-border)'}`,
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              fontFamily: 'var(--font-body)',
              transition: 'all var(--duration-fast)',
            }}
            onMouseEnter={e => { if (!sortMenuOpen) { e.currentTarget.style.borderColor = 'var(--color-border-hover)'; e.currentTarget.style.color = 'var(--color-text)' } }}
            onMouseLeave={e => { if (!sortMenuOpen) { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.color = 'var(--color-text-secondary)' } }}
          >
            <SortIcon />
            <span className="hidden sm:inline">{activeSortLabel}</span>
            <ChevronDown />
          </button>

          {sortMenuOpen && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 6px)',
              right: 0,
              width: 180,
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: '10px',
              boxShadow: '0 12px 32px rgba(0,0,0,0.4)',
              zIndex: 100,
              overflow: 'hidden',
              animation: 'fadeUp 120ms var(--ease-out) both',
            }}>
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { setSortBy(opt.value); setSortMenuOpen(false) }}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '10px 14px',
                    textAlign: 'left',
                    background: sortBy === opt.value ? 'var(--color-accent-dim)' : 'none',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: sortBy === opt.value ? 600 : 400,
                    color: sortBy === opt.value ? 'var(--color-accent)' : 'var(--color-text)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
                    transition: 'background var(--duration-fast)',
                  }}
                  onMouseEnter={e => { if (sortBy !== opt.value) e.currentTarget.style.background = 'var(--color-bg-card)' }}
                  onMouseLeave={e => { if (sortBy !== opt.value) e.currentTarget.style.background = 'none' }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Close sort menu on outside click ── */}
      {sortMenuOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 29 }}
          onClick={() => setSortMenuOpen(false)}
        />
      )}

      {/* ── Empty state (no songs at all) ── */}
      {songs.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '48px 24px',
          border: '1px dashed var(--color-border)',
          borderRadius: '16px',
          background: 'var(--color-bg-elevated)',
        }}>
          <div style={{ color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <MusicIcon />
          </div>
          <p style={{ fontWeight: 600, fontSize: '17px', color: 'var(--color-text)', margin: '0 0 8px' }}>
            Your collection is empty
          </p>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', margin: '0 0 24px' }}>
            Paste any YouTube link to add your first track
          </p>
          <button
            onClick={onAddClick}
            style={{
              padding: '12px 28px',
              background: 'var(--color-accent)',
              color: 'var(--color-bg)',
              border: 'none',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'var(--font-body)',
              transition: 'background var(--duration-fast)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--color-accent-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--color-accent)'}
          >
            Add your first track
          </button>
        </div>
      )}

      {/* ── No search results ── */}
      {songs.length > 0 && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--color-text-muted)', fontSize: '14px' }}>
          No results for &ldquo;<span style={{ color: 'var(--color-text-secondary)' }}>{search}</span>&rdquo;
        </div>
      )}

      {/* ── Song grid ── */}
      {filtered.length > 0 && (
        <div className="song-grid">
          {filtered.map((song, i) => (
            <div key={song.id} className="song-card-wrap" style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}>
              <SongCard
                song={song}
                isActive={currentSong?.id === song.id}
                isPlaying={isPlaying}
                onPlay={() => onPlay(song)}
                onTrash={() => onTrash(song.id)}
              />
            </div>
          ))}
        </div>
      )}

      <style>{`
        .song-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 10px;
        }
        @media (min-width: 640px) {
          .song-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; }
        }
        @media (min-width: 1024px) {
          .song-grid { grid-template-columns: repeat(3, 1fr); gap: 16px; }
        }
        @media (min-width: 1280px) {
          .song-grid { grid-template-columns: repeat(4, 1fr); gap: 18px; }
        }
      `}</style>
    </div>
  )
}
