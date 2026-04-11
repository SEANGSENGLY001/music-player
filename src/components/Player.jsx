import { useEffect, useRef, useState, useCallback, useMemo } from 'react'

// ── Icons ─────────────────────────────────────────────────────────────────────
const PlayIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
)
const PauseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
)
const PrevIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" /></svg>
)
const NextIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6h2v12h-2z" /></svg>
)
const VolumeIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
  </svg>
)

// ── YouTube API loader ────────────────────────────────────────────────────────
let ytApiLoaded = false
let ytApiCallbacks = []

function loadYouTubeAPI() {
  if (ytApiLoaded) return
  if (window.YT && window.YT.Player) { ytApiLoaded = true; return }
  const tag = document.createElement('script')
  tag.src = 'https://www.youtube.com/iframe_api'
  document.head.appendChild(tag)
  window.onYouTubeIframeAPIReady = () => {
    ytApiLoaded = true
    ytApiCallbacks.forEach(cb => cb())
    ytApiCallbacks = []
  }
}

function whenYTReady(cb) {
  if (ytApiLoaded && window.YT?.Player) cb()
  else { ytApiCallbacks.push(cb); loadYouTubeAPI() }
}

function formatTime(sec) {
  if (!sec || isNaN(sec)) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

// ── Player ────────────────────────────────────────────────────────────────────
export default function Player({ currentSong, songs, onSongChange }) {
  const playerRef     = useRef(null)
  const intervalRef   = useRef(null)
  const currentSongRef = useRef(currentSong)
  const songsRef      = useRef(songs)
  const onSongChangeRef = useRef(onSongChange)

  const [isPlaying,    setIsPlaying]    = useState(false)
  const [volume,       setVolume]       = useState(80)
  const [currentTime,  setCurrentTime]  = useState(0)
  const [duration,     setDuration]     = useState(0)
  const [isSeeking,    setIsSeeking]    = useState(false)

  useEffect(() => { currentSongRef.current = currentSong }, [currentSong])
  useEffect(() => { songsRef.current = songs }, [songs])
  useEffect(() => { onSongChangeRef.current = onSongChange }, [onSongChange])

  const handleNext = useCallback(() => {
    const cur  = currentSongRef.current
    const list = songsRef.current
    if (!cur || !list.length) return
    const idx = list.findIndex(s => s.id === cur.id)
    onSongChangeRef.current(list[(idx + 1) % list.length])
  }, [])

  const handlePrev = useCallback(() => {
    const cur  = currentSongRef.current
    const list = songsRef.current
    if (!cur || !list.length) return
    const idx = list.findIndex(s => s.id === cur.id)
    onSongChangeRef.current(list[(idx - 1 + list.length) % list.length])
  }, [])

  const startPolling = useCallback(() => {
    if (intervalRef.current) return
    intervalRef.current = setInterval(() => {
      const p = playerRef.current
      if (!p || isSeeking) return
      setCurrentTime(p.getCurrentTime?.() ?? 0)
      setDuration(p.getDuration?.() ?? 0)
    }, 500)
  }, [isSeeking])

  const stopPolling = useCallback(() => {
    clearInterval(intervalRef.current)
    intervalRef.current = null
  }, [])

  useEffect(() => {
    whenYTReady(() => {
      if (playerRef.current) return
      playerRef.current = new window.YT.Player('yt-player', {
        height: '1', width: '1', videoId: '',
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, modestbranding: 1, rel: 0 },
        events: {
          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.PLAYING) { setIsPlaying(true);  startPolling() }
            if (e.data === window.YT.PlayerState.PAUSED)  { setIsPlaying(false); stopPolling() }
            if (e.data === window.YT.PlayerState.ENDED)   { setIsPlaying(false); stopPolling(); handleNext() }
          },
        },
      })
    })
    return () => stopPolling()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!currentSong) return
    setCurrentTime(0)
    setDuration(0)
    const load = () => {
      if (playerRef.current?.loadVideoById) {
        playerRef.current.loadVideoById(currentSong.youtube_id)
        playerRef.current.setVolume(volume)
      }
    }
    playerRef.current?.loadVideoById ? load() : whenYTReady(load)
  }, [currentSong?.youtube_id]) // eslint-disable-line react-hooks/exhaustive-deps

  const handlePlayPause = () => {
    if (!playerRef.current) return
    const state = playerRef.current.getPlayerState()
    state === window.YT.PlayerState.PLAYING
      ? playerRef.current.pauseVideo()
      : playerRef.current.playVideo()
  }

  // ── Media Session API (for iOS lock screen / Bluetooth controls) ──────────
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentSong) return

    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentSong.title || 'Unknown Title',
      artist: currentSong.author_name || 'Unknown Artist',
      album: 'Your Collection',
      artwork: currentSong.thumbnail
        ? [{ src: currentSong.thumbnail, sizes: '96x96', type: 'image/jpeg' }]
        : [],
    })

    const actionHandlers = {
      play:       () => playerRef.current?.playVideo(),
      pause:      () => playerRef.current?.pauseVideo(),
      stop:       () => playerRef.current?.pauseVideo(),
      previoustrack: handlePrev,
      nexttrack:  handleNext,
      seekbackward: () => {
        const ct = playerRef.current?.getCurrentTime?.() ?? 0
        playerRef.current?.seekTo(Math.max(0, ct - 10), true)
      },
      seekforward: () => {
        const ct = playerRef.current?.getCurrentTime?.() ?? 0
        const dur = playerRef.current?.getDuration?.() ?? 0
        playerRef.current?.seekTo(Math.min(dur, ct + 10), true)
      },
    }

    for (const [action, handler] of Object.entries(actionHandlers)) {
      try { navigator.mediaSession.setActionHandler(action, handler) } catch {}
    }

    return () => {
      for (const action of Object.keys(actionHandlers)) {
        try { navigator.mediaSession.setActionHandler(action, null) } catch {}
      }
    }
  }, [currentSong, handlePrev, handleNext])

  // Update playback state for Media Session
  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused'
  }, [isPlaying])

  // ── iOS Background Audio Fix ─────────────────────────────────────────────
  // iOS suspends web apps when backgrounded, pausing the YouTube player.
  // We keep a silent audio element playing to maintain the audio session.
  const audioRef = useRef(null)
  const wasPlayingBeforeHidden = useRef(false)

  useEffect(() => {
    // Create silent audio element for iOS background audio
    const audio = document.createElement('audio')
    audio.loop = true
    // Silent 1-second MP3 (data URI) - keeps audio session alive
    audio.src = 'data:audio/mp3;base64,//NExAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq'
    audioRef.current = audio
    document.body.appendChild(audio)

    return () => {
      audio.pause()
      audio.remove()
    }
  }, [])

  // Handle visibility changes for iOS background audio
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // App is being backgrounded
        wasPlayingBeforeHidden.current = isPlaying
        if (isPlaying && audioRef.current) {
          // Start silent audio to keep session alive
          audioRef.current.play().catch(() => {})
        }
      } else {
        // App is coming back to foreground
        if (audioRef.current) {
          audioRef.current.pause()
        }
        // Resume YouTube player if it was playing
        if (wasPlayingBeforeHidden.current && playerRef.current) {
          playerRef.current.playVideo()
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [isPlaying])

  // Sync silent audio with YouTube player state
  useEffect(() => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.play().catch(() => {})
    } else {
      audioRef.current.pause()
    }
  }, [isPlaying])

  const handleVolume = (e) => {
    const val = Number(e.target.value)
    setVolume(val)
    playerRef.current?.setVolume(val)
  }

  const handleSeekStart  = () => setIsSeeking(true)
  const handleSeekChange = (e) => setCurrentTime(Number(e.target.value))
  const handleSeekEnd    = (e) => {
    const val = Number(e.target.value)
    setIsSeeking(false)
    setCurrentTime(val)
    playerRef.current?.seekTo(val, true)
  }

  // Hidden player — always rendered so YT API initialises
  const hiddenPlayer = useMemo(() => (
    <div id="yt-player-container" style={{
      position: 'fixed', bottom: '-9999px', left: '-9999px',
      width: 1, height: 1, overflow: 'hidden', pointerEvents: 'none',
    }}>
      <div id="yt-player" />
    </div>
  ), [])

  if (!currentSong) return hiddenPlayer

  const seekPct = duration > 0 ? (currentTime / duration) * 100 : 0

  const thumbStyle = {
    background: `linear-gradient(to right, var(--color-accent) ${seekPct}%, var(--color-border) ${seekPct}%)`,
    flex: 1,
    height: 4,
    borderRadius: 4,
    cursor: 'pointer',
  }

  const volPct = volume
  const volStyle = {
    background: `linear-gradient(to right, var(--color-accent) ${volPct}%, var(--color-border) ${volPct}%)`,
    width: 88,
    height: 4,
    borderRadius: 4,
    cursor: 'pointer',
  }

  const seekBar = (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', minWidth: 32, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
        {formatTime(currentTime)}
      </span>
      <input
        type="range"
        min="0"
        max={duration || 100}
        step="0.5"
        value={currentTime}
        onMouseDown={handleSeekStart}
        onTouchStart={handleSeekStart}
        onChange={handleSeekChange}
        onMouseUp={handleSeekEnd}
        onTouchEnd={handleSeekEnd}
        style={thumbStyle}
      />
      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', minWidth: 32, fontVariantNumeric: 'tabular-nums' }}>
        {formatTime(duration)}
      </span>
    </div>
  )

  const playBtn = (size = 44) => (
    <button
      onClick={handlePlayPause}
      style={{
        width: size, height: size,
        borderRadius: '50%',
        background: 'var(--color-accent)',
        color: 'var(--color-bg)',
        border: 'none',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        transition: 'background var(--duration-fast), transform var(--duration-fast)',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-accent-hover)'; e.currentTarget.style.transform = 'scale(1.05)' }}
      onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-accent)'; e.currentTarget.style.transform = 'scale(1)' }}
    >
      {isPlaying ? <PauseIcon /> : <PlayIcon />}
    </button>
  )

  const iconBtn = {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    color: 'var(--color-text-secondary)',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '50%',
    transition: 'color var(--duration-fast), background var(--duration-fast)',
  }

  return (
    <>
      {hiddenPlayer}

      {/* player-bar class handles bottom: 0 on desktop, bottom: 64px on mobile (above bottom nav) */}
      <div
        className="player-bar"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          zIndex: 49,
          background: 'rgba(18, 22, 34, 0.97)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        {/* ── Mobile layout (< 640px) ── */}
        <div className="sm:hidden" style={{ padding: '10px 16px 8px' }}>
          {/* Row 1: thumbnail + info + play */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <img
              src={currentSong.thumbnail}
              alt={currentSong.title}
              style={{ width: 44, height: 44, borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                fontWeight: 600,
                fontSize: '13px',
                color: 'var(--color-text)',
                margin: 0,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {currentSong.title}
              </p>
              <p style={{
                fontSize: '11px',
                color: 'var(--color-text-secondary)',
                margin: '2px 0 0',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {currentSong.author_name}
              </p>
            </div>
            {playBtn(44)}
          </div>
          {/* Row 2: seek bar */}
          <div style={{ marginBottom: '8px' }}>{seekBar}</div>
          {/* Row 3: prev / next */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
            <button
              style={iconBtn}
              onClick={handlePrev}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-text)'; e.currentTarget.style.background = 'var(--color-bg-card)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-secondary)'; e.currentTarget.style.background = 'none' }}
            >
              <PrevIcon />
            </button>
            <button
              style={iconBtn}
              onClick={handleNext}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-text)'; e.currentTarget.style.background = 'var(--color-bg-card)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-secondary)'; e.currentTarget.style.background = 'none' }}
            >
              <NextIcon />
            </button>
          </div>
          <div style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
        </div>

        {/* ── Desktop layout (≥ 640px) ── */}
        <div className="hidden sm:block" style={{ maxWidth: '1200px', margin: '0 auto', padding: '10px 24px 8px' }}>
          {/* Seek bar */}
          <div style={{ marginBottom: '8px' }}>{seekBar}</div>
          {/* Controls row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            {/* Song info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
              <img
                src={currentSong.thumbnail}
                alt={currentSong.title}
                style={{ width: 46, height: 46, borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
              />
              <div style={{ minWidth: 0 }}>
                <p style={{
                  fontWeight: 600,
                  fontSize: '14px',
                  color: 'var(--color-text)',
                  margin: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {currentSong.title}
                </p>
                <p style={{
                  fontSize: '12px',
                  color: 'var(--color-text-secondary)',
                  margin: '2px 0 0',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {currentSong.author_name}
                </p>
              </div>
            </div>

            {/* Playback controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
              <button
                style={iconBtn}
                onClick={handlePrev}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-text)'; e.currentTarget.style.background = 'var(--color-bg-card)' }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-secondary)'; e.currentTarget.style.background = 'none' }}
              >
                <PrevIcon />
              </button>
              {playBtn(46)}
              <button
                style={iconBtn}
                onClick={handleNext}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-text)'; e.currentTarget.style.background = 'var(--color-bg-card)' }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-secondary)'; e.currentTarget.style.background = 'none' }}
              >
                <NextIcon />
              </button>
            </div>

            {/* Volume */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, justifyContent: 'flex-end' }}>
              <div style={{ color: 'var(--color-text-muted)', display: 'flex' }}>
                <VolumeIcon />
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={handleVolume}
                style={volStyle}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
