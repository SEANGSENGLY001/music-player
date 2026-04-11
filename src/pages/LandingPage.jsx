import AuthButton from '../components/AuthButton'

// ── Feature icons ─────────────────────────────────────────────────────────────
const icons = {
  link: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  ),
  collection: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  play: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  ),
  logo: (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
    </svg>
  ),
  shield: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
}

const features = [
  {
    icon: icons.link,
    title: 'Paste & Play',
    desc: 'Drop any YouTube URL and it\'s instantly part of your collection.',
  },
  {
    icon: icons.collection,
    title: 'Your Library',
    desc: 'All your tracks in one place — organized, searchable, and ready to stream.',
  },
  {
    icon: icons.play,
    title: 'Queue & Navigate',
    desc: 'Play through your collection seamlessly with full controls.',
  },
]

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden', background: 'var(--color-bg)' }}>

      {/* ── Subtle gradient mesh ── */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at 50% 0%, rgba(22,27,39,1) 0%, var(--color-bg) 60%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        top: -100, left: '20%',
        width: 600, height: 600,
        borderRadius: '50%',
        background: 'var(--color-accent)',
        opacity: 0.025,
        filter: 'blur(120px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: -100, right: '15%',
        width: 400, height: 400,
        borderRadius: '50%',
        background: 'var(--color-accent)',
        opacity: 0.015,
        filter: 'blur(100px)',
        pointerEvents: 'none',
      }} />

      <div style={{
        position: 'relative',
        zIndex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '80px 24px 60px',
      }}>

        {/* ── Hero ── */}
        <div style={{ maxWidth: '600px', textAlign: 'center', marginBottom: '80px' }}>

          {/* Logo mark */}
          <div
            className="fade-in"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 72,
              height: 72,
              borderRadius: '20px',
              background: 'var(--color-accent-dim)',
              border: '1px solid rgba(201, 165, 46, 0.25)',
              color: 'var(--color-accent)',
              marginBottom: '32px',
            }}
          >
            {icons.logo}
          </div>

          {/* Security badge */}
          <div
            className="fade-in fade-in-delay-1"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '20px',
              background: 'var(--color-accent-dim)',
              border: '1px solid rgba(201, 165, 46, 0.2)',
              color: 'var(--color-accent)',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              marginBottom: '24px',
            }}
          >
            {icons.shield}
            Encrypted & Private
          </div>

          {/* Headline */}
          <h1
            className="fade-in fade-in-delay-2 text-balance"
            style={{
              fontWeight: 800,
              fontSize: 'clamp(2.4rem, 6vw, 3.8rem)',
              letterSpacing: '-0.04em',
              lineHeight: 1.08,
              color: 'var(--color-text)',
              margin: '0 0 20px',
            }}
          >
            Your Personal{' '}
            <span style={{ color: 'var(--color-accent)' }}>Music Collection</span>
          </h1>

          <p
            className="fade-in fade-in-delay-3 text-balance"
            style={{
              fontSize: '17px',
              lineHeight: 1.65,
              color: 'var(--color-text-secondary)',
              margin: '0 0 36px',
              maxWidth: '440px',
              marginLeft: 'auto',
              marginRight: 'auto',
            }}
          >
            Curate your perfect library. Paste YouTube links, organize your
            favorites, and stream without interruption.
          </p>

          <div className="fade-in fade-in-delay-3">
            <AuthButton />
          </div>

          <p
            className="fade-in fade-in-delay-3"
            style={{
              marginTop: '20px',
              fontSize: '13px',
              color: 'var(--color-text-muted)',
              letterSpacing: '0.02em',
            }}
          >
            No credit card required — Free forever
          </p>
        </div>

        {/* ── Feature cards ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(1, 1fr)',
          gap: 1,
          maxWidth: '840px',
          width: '100%',
          background: 'var(--color-border)',
          borderRadius: '18px',
          overflow: 'hidden',
          border: '1px solid var(--color-border)',
        }}>
          <style>{`
            @media (min-width: 768px) {
              .feature-grid { grid-template-columns: repeat(3, 1fr) !important; }
            }
          `}</style>
          <div
            className="feature-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: 1,
            }}
          >
            {features.map((f) => (
              <div
                key={f.title}
                style={{
                  padding: '28px 28px 32px',
                  background: 'var(--color-bg-elevated)',
                  transition: 'background var(--duration-normal)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-bg-card)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--color-bg-elevated)'}
              >
                <div style={{
                  color: 'var(--color-accent)',
                  marginBottom: '14px',
                  opacity: 0.85,
                  display: 'inline-flex',
                  padding: '10px',
                  borderRadius: '10px',
                  background: 'var(--color-accent-dim)',
                }}>
                  {f.icon}
                </div>
                <h3 style={{
                  fontWeight: 700,
                  fontSize: '15px',
                  letterSpacing: '-0.02em',
                  color: 'var(--color-text)',
                  margin: '0 0 8px',
                }}>
                  {f.title}
                </h3>
                <p style={{
                  fontSize: '13px',
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.6,
                  margin: 0,
                }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p style={{
          marginTop: '48px',
          fontSize: '12px',
          color: 'var(--color-text-muted)',
          letterSpacing: '0.03em',
        }}>
          Built with care · End-to-end secured
        </p>
      </div>
    </div>
  )
}
