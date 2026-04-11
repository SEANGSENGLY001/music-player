import { useState, useEffect } from 'react'
import { usePlaylists, addSongToPlaylist, getPlaylistsContainingSong } from '../hooks/usePlaylists'

// ── Icons ─────────────────────────────────────────────────────────────────────
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
)

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

const SpinnerIcon = () => (
  <svg style={{ animation: 'spin 0.75s linear infinite' }} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
)

// Derive a playlist cover from its joined songs (first by position)
function getCover(playlist) {
  const sorted = [...(playlist.playlist_songs ?? [])]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
  return sorted[0]?.songs?.thumbnail ?? null
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export default function AddToPlaylistModal({ song, onClose }) {
  const { playlists, loading, createPlaylist } = usePlaylists()

  const [containingIds, setContainingIds] = useState(new Set())
  const [loadingIds,    setLoadingIds]    = useState(new Set())  // per-row loading
  const [addedIds,      setAddedIds]      = useState(new Set())  // transient success
  const [creating,      setCreating]      = useState(false)      // show inline create
  const [newName,       setNewName]       = useState('')
  const [savingNew,     setSavingNew]     = useState(false)
  const [toastMsg,      setToastMsg]      = useState('')

  // Load which playlists already contain this song
  useEffect(() => {
    getPlaylistsContainingSong(song.id).then(setContainingIds)
  }, [song.id])

  const showToast = (msg) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 2500)
  }

  const handleAdd = async (playlistId) => {
    if (containingIds.has(playlistId) || loadingIds.has(playlistId)) return

    setLoadingIds((s) => new Set([...s, playlistId]))
    try {
      await addSongToPlaylist(playlistId, song.id)
      setContainingIds((s) => new Set([...s, playlistId]))
      setAddedIds((s) => new Set([...s, playlistId]))
      showToast('Added to playlist')
    } catch (err) {
      if (err.message === 'already_in_playlist') {
        setContainingIds((s) => new Set([...s, playlistId]))
      } else {
        showToast('Could not add. Try again.')
      }
    } finally {
      setLoadingIds((s) => { const n = new Set(s); n.delete(playlistId); return n })
    }
  }

  const handleCreateAndAdd = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    setSavingNew(true)
    try {
      const pl = await createPlaylist(newName.trim())
      await addSongToPlaylist(pl.id, song.id)
      setContainingIds((s) => new Set([...s, pl.id]))
      setNewName('')
      setCreating(false)
      showToast(`Added to "${pl.name}"`)
    } catch {
      showToast('Could not create playlist.')
    } finally {
      setSavingNew(false)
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
      <div
        className="slide-up sm:rounded-2xl"
        style={{
          width: '100%',
          maxWidth: 480,
          background: 'var(--color-bg-elevated)',
          border: '1px solid var(--color-border)',
          borderRadius: '20px 20px 0 0',
          boxShadow: '0 -12px 48px rgba(0,0,0,0.55)',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Drag handle */}
        <div className="sm:hidden" style={{ display: 'flex', justifyContent: 'center', padding: '14px 0 8px', flexShrink: 0 }}>
          <div style={{ width: 40, height: 4, borderRadius: 2, background: 'var(--color-border)' }} />
        </div>

        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px',
          borderBottom: '1px solid var(--color-border)',
          flexShrink: 0,
        }}>
          <div>
            <h2 style={{ fontWeight: 700, fontSize: '16px', letterSpacing: '-0.02em', color: 'var(--color-text)', margin: 0 }}>
              Add to Playlist
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: '3px 0 0',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 260 }}>
              {song.title}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--color-text-muted)',
              transition: 'background var(--duration-fast), color var(--duration-fast)',
              flexShrink: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-bg-card)'; e.currentTarget.style.color = 'var(--color-text)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--color-text-muted)' }}
          >
            <CloseIcon />
          </button>
        </div>

        {/* Scrollable list */}
        <div style={{ overflowY: 'auto', flex: 1 }}>

          {/* ── New playlist row ── */}
          {!creating ? (
            <button
              onClick={() => setCreating(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: '14px',
                width: '100%', padding: '14px 20px',
                background: 'none', border: 'none', borderBottom: '1px solid var(--color-border)',
                cursor: 'pointer', fontFamily: 'var(--font-body)',
                transition: 'background var(--duration-fast)',
                textAlign: 'left',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-bg-card)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              {/* Plus icon box */}
              <div style={{
                width: 44, height: 44, borderRadius: '8px', flexShrink: 0,
                background: 'var(--color-bg-card)',
                border: '1.5px dashed var(--color-border-hover)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--color-accent)',
              }}>
                <PlusIcon />
              </div>
              <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-accent)' }}>
                New playlist
              </span>
            </button>
          ) : (
            <form
              onSubmit={handleCreateAndAdd}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '12px 20px',
                borderBottom: '1px solid var(--color-border)',
                background: 'var(--color-accent-dim)',
              }}
            >
              <input
                autoFocus
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Playlist name…"
                maxLength={100}
                style={{
                  flex: 1,
                  background: 'var(--color-bg-card)',
                  border: '1px solid var(--color-accent)',
                  borderRadius: '8px',
                  padding: '9px 12px',
                  fontSize: '14px',
                  color: 'var(--color-text)',
                  outline: 'none',
                  fontFamily: 'var(--font-body)',
                }}
              />
              <button
                type="submit"
                disabled={!newName.trim() || savingNew}
                style={{
                  padding: '9px 16px',
                  background: newName.trim() ? 'var(--color-accent)' : 'var(--color-bg-card)',
                  border: 'none', borderRadius: '8px',
                  fontSize: '13px', fontWeight: 700,
                  color: newName.trim() ? 'var(--color-bg)' : 'var(--color-text-muted)',
                  cursor: !newName.trim() || savingNew ? 'not-allowed' : 'pointer',
                  opacity: !newName.trim() || savingNew ? 0.6 : 1,
                  fontFamily: 'var(--font-body)',
                  display: 'flex', alignItems: 'center', gap: '6px',
                  whiteSpace: 'nowrap',
                  transition: 'background var(--duration-fast)',
                }}
              >
                {savingNew ? <SpinnerIcon /> : null}
                {savingNew ? 'Creating…' : 'Create & Add'}
              </button>
              <button
                type="button"
                onClick={() => { setCreating(false); setNewName('') }}
                style={{
                  padding: '9px',
                  background: 'none', border: 'none',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center',
                }}
              >
                <CloseIcon />
              </button>
            </form>
          )}

          {/* ── Playlists list ── */}
          {loading ? (
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[1, 2, 3].map((i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 8, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div className="skeleton" style={{ height: 13, width: '60%', marginBottom: 6 }} />
                    <div className="skeleton" style={{ height: 11, width: '30%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : playlists.length === 0 ? (
            <p style={{ padding: '24px 20px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '14px' }}>
              No playlists yet. Create one above.
            </p>
          ) : (
            playlists.map((pl) => {
              const cover      = getCover(pl)
              const songCount  = pl.playlist_songs?.length ?? 0
              const inPlaylist = containingIds.has(pl.id)
              const isLoading  = loadingIds.has(pl.id)

              return (
                <button
                  key={pl.id}
                  onClick={() => handleAdd(pl.id)}
                  disabled={inPlaylist || isLoading}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '14px',
                    width: '100%', padding: '10px 20px',
                    background: 'none', border: 'none',
                    cursor: inPlaylist ? 'default' : 'pointer',
                    fontFamily: 'var(--font-body)',
                    transition: 'background var(--duration-fast)',
                    textAlign: 'left',
                  }}
                  onMouseEnter={e => { if (!inPlaylist) e.currentTarget.style.background = 'var(--color-bg-card)' }}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  {/* Cover */}
                  <div style={{
                    width: 44, height: 44, borderRadius: '8px', flexShrink: 0,
                    overflow: 'hidden', background: 'var(--color-bg-card)',
                    border: '1px solid var(--color-border)',
                  }}>
                    {cover ? (
                      <img src={cover} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{
                        width: '100%', height: '100%',
                        background: 'linear-gradient(135deg, var(--color-bg-card-hover), var(--color-border))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'var(--color-text-muted)',
                      }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                          <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" />
                          <line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" />
                          <line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                      fontWeight: 500, fontSize: '14px',
                      color: inPlaylist ? 'var(--color-accent)' : 'var(--color-text)',
                      margin: 0,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {pl.name}
                    </p>
                    <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
                      {songCount} {songCount === 1 ? 'track' : 'tracks'}
                    </p>
                  </div>

                  {/* Status */}
                  <div style={{ flexShrink: 0, color: inPlaylist ? 'var(--color-accent)' : 'var(--color-text-muted)', display: 'flex' }}>
                    {isLoading ? <SpinnerIcon /> : inPlaylist ? <CheckIcon /> : null}
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Toast */}
        {toastMsg && (
          <div className="fade-in" style={{
            margin: '0 16px 16px',
            padding: '10px 14px',
            borderRadius: '10px',
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--color-text)',
            textAlign: 'center',
            flexShrink: 0,
          }}>
            {toastMsg}
          </div>
        )}

        <div className="sm:hidden" style={{ height: 'env(safe-area-inset-bottom, 0px)', flexShrink: 0 }} />
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
