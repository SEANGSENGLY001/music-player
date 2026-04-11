import { useState } from 'react'
import { extractYouTubeId, fetchYouTubeMeta } from '../lib/youtube'

// ── Icons ─────────────────────────────────────────────────────────────────────
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
)

const LinkIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
)

const MusicNoteIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
  </svg>
)

const Spinner = () => (
  <svg style={{ animation: 'spin 0.75s linear infinite' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
)

const CheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

// ── Modal ─────────────────────────────────────────────────────────────────────
export default function AddSongModal({ onAdd, onClose, existingSongs = [] }) {
  const [url,      setUrl]      = useState('')
  const [preview,  setPreview]  = useState(null)
  const [fetching, setFetching] = useState(false)
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState('')

  const handleFetch = async () => {
    setError('')
    setPreview(null)
    const id = extractYouTubeId(url)
    if (!id) {
      setError('Could not find a YouTube video ID. Try a youtube.com or youtu.be link.')
      return
    }
    setFetching(true)
    try {
      const meta = await fetchYouTubeMeta(id)
      setPreview({ ...meta, youtube_id: id })
    } catch {
      setError('Could not fetch video info. Make sure the video is public.')
    } finally {
      setFetching(false)
    }
  }

  const handleAdd = async () => {
    if (!preview) return
    const isDuplicate = existingSongs.some((s) => s.youtube_id === preview.youtube_id)
    if (isDuplicate) {
      setError('This track is already in your collection.')
      return
    }
    setSaving(true)
    try {
      await onAdd({
        youtube_id:  preview.youtube_id,
        title:       preview.title,
        thumbnail:   preview.thumbnail,
        author_name: preview.author_name,
      })
      onClose()
    } catch {
      setError('Could not save the track. Please try again.')
      setSaving(false)
    }
  }

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        background: 'rgba(13, 17, 23, 0.85)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        padding: 0,
      }}
      className="sm:items-center sm:px-4"
    >
      <div
        className="slide-up sm:rounded-2xl"
        style={{
          width: '100%',
          maxWidth: '500px',
          background: 'var(--color-bg-elevated)',
          border: '1px solid var(--color-border)',
          borderRadius: '20px 20px 0 0',
          boxShadow: '0 -12px 48px rgba(0, 0, 0, 0.6)',
          overflow: 'hidden',
        }}
      >
        {/* Drag handle — mobile only */}
        <div
          className="sm:hidden"
          style={{ display: 'flex', justifyContent: 'center', padding: '14px 0 8px' }}
        >
          <div style={{ width: 40, height: 4, borderRadius: 2, background: 'var(--color-border)' }} />
        </div>

        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid var(--color-border)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 32, height: 32,
              borderRadius: '8px',
              background: 'var(--color-accent-dim)',
              border: '1px solid rgba(201,165,46,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--color-accent)',
            }}>
              <MusicNoteIcon />
            </div>
            <h2 style={{
              fontWeight: 700,
              fontSize: '16px',
              letterSpacing: '-0.02em',
              color: 'var(--color-text)',
              margin: 0,
            }}>
              Add a Track
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32, height: 32,
              borderRadius: '8px',
              color: 'var(--color-text-muted)',
              background: 'none',
              transition: 'background var(--duration-fast), color var(--duration-fast)',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-bg-card)'; e.currentTarget.style.color = 'var(--color-text)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--color-text-muted)' }}
          >
            <CloseIcon />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px' }}>

          {/* URL input row */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <div style={{
                position: 'absolute',
                left: 12, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)',
                pointerEvents: 'none',
                display: 'flex',
              }}>
                <LinkIcon />
              </div>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && url.trim() && !fetching && handleFetch()}
                placeholder="Paste YouTube URL"
                autoFocus
                style={{
                  width: '100%',
                  background: 'var(--color-bg-card)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '10px',
                  padding: '11px 12px 11px 36px',
                  fontSize: '14px',
                  color: 'var(--color-text)',
                  outline: 'none',
                  boxSizing: 'border-box',
                  fontFamily: 'var(--font-body)',
                  transition: 'border-color var(--duration-fast)',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
              />
            </div>
            <button
              onClick={handleFetch}
              disabled={!url.trim() || fetching}
              style={{
                padding: '11px 18px',
                background: 'var(--color-bg-card)',
                border: '1px solid var(--color-border)',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 600,
                color: fetching || !url.trim() ? 'var(--color-text-muted)' : 'var(--color-text)',
                cursor: fetching || !url.trim() ? 'not-allowed' : 'pointer',
                opacity: !url.trim() || fetching ? 0.5 : 1,
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: 'var(--font-body)',
                flexShrink: 0,
                transition: 'border-color var(--duration-fast), color var(--duration-fast)',
              }}
              onMouseEnter={e => { if (!fetching && url.trim()) e.currentTarget.style.borderColor = 'var(--color-border-hover)' }}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
            >
              {fetching ? <Spinner /> : 'Fetch'}
            </button>
          </div>

          {/* Error */}
          {error && (
            <p style={{
              color: 'var(--color-error)',
              fontSize: '13px',
              margin: '0 0 12px',
              padding: '10px 12px',
              borderRadius: '8px',
              background: 'rgba(196, 74, 58, 0.08)',
              border: '1px solid rgba(196, 74, 58, 0.2)',
            }}>
              {error}
            </p>
          )}

          {/* Preview card */}
          {preview && (
            <div
              className="fade-in"
              style={{
                display: 'flex',
                gap: '12px',
                alignItems: 'center',
                background: 'var(--color-bg-card)',
                border: '1px solid var(--color-border)',
                borderRadius: '12px',
                padding: '12px',
                marginBottom: '20px',
              }}
            >
              <img
                src={preview.thumbnail}
                alt={preview.title}
                style={{ width: 76, height: 54, objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
              />
              <div style={{ minWidth: 0 }}>
                <p style={{
                  fontWeight: 600,
                  fontSize: '13px',
                  color: 'var(--color-text)',
                  margin: '0 0 4px',
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  lineHeight: 1.35,
                }}>
                  {preview.title}
                </p>
                <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>
                  {preview.author_name}
                </p>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  marginTop: '6px',
                  color: 'var(--color-success)',
                  fontSize: '11px',
                  fontWeight: 600,
                }}>
                  <CheckIcon />
                  Ready to add
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              onClick={handleAdd}
              disabled={!preview || saving}
              style={{
                width: '100%',
                padding: '14px',
                background: preview && !saving ? 'var(--color-accent)' : 'var(--color-bg-card)',
                color: preview && !saving ? 'var(--color-bg)' : 'var(--color-text-muted)',
                border: `1px solid ${preview && !saving ? 'var(--color-accent)' : 'var(--color-border)'}`,
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: !preview || saving ? 'not-allowed' : 'pointer',
                opacity: !preview || saving ? 0.55 : 1,
                fontFamily: 'var(--font-body)',
                transition: 'background var(--duration-fast)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                letterSpacing: '-0.01em',
              }}
              onMouseEnter={e => { if (preview && !saving) e.currentTarget.style.background = 'var(--color-accent-hover)' }}
              onMouseLeave={e => { if (preview && !saving) e.currentTarget.style.background = 'var(--color-accent)' }}
            >
              {saving && <Spinner />}
              {saving ? 'Adding…' : 'Add to Collection'}
            </button>
            <button
              onClick={onClose}
              style={{
                width: '100%',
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
          </div>
        </div>

        {/* iOS safe area spacer */}
        <div className="sm:hidden" style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
