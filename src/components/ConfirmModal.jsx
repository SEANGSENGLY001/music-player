/**
 * Reusable confirmation dialog.
 *
 * Props:
 *   title         – bold heading
 *   message       – body text (can be a ReactNode)
 *   confirmLabel  – text on the confirm button (default "Confirm")
 *   confirmDanger – if true, confirm button is red
 *   onConfirm     – called when user confirms
 *   onCancel      – called when user cancels / closes
 */
export default function ConfirmModal({
  title,
  message,
  confirmLabel = 'Confirm',
  confirmDanger = false,
  onConfirm,
  onCancel,
}) {
  return (
    <div
      onClick={onCancel}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: 'rgba(13, 17, 23, 0.8)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        className="fade-in"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--color-bg-elevated)',
          border: '1px solid var(--color-border)',
          borderRadius: '16px',
          padding: '28px',
          width: '100%',
          maxWidth: '400px',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.6)',
        }}
      >
        <h2 style={{
          fontWeight: 700,
          fontSize: '18px',
          letterSpacing: '-0.02em',
          color: 'var(--color-text)',
          margin: '0 0 10px',
        }}>
          {title}
        </h2>
        <p style={{
          fontSize: '14px',
          color: 'var(--color-text-secondary)',
          margin: '0 0 24px',
          lineHeight: 1.6,
        }}>
          {message}
        </p>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button
            onClick={onCancel}
            style={{
              background: 'transparent',
              border: '1px solid var(--color-border)',
              borderRadius: '9px',
              padding: '10px 20px',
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
          <button
            onClick={onConfirm}
            style={{
              background: confirmDanger ? '#c0392b' : 'var(--color-accent)',
              border: 'none',
              borderRadius: '9px',
              padding: '10px 20px',
              fontSize: '14px',
              fontWeight: 600,
              color: confirmDanger ? '#fff' : 'var(--color-bg)',
              cursor: 'pointer',
              fontFamily: 'var(--font-body)',
              transition: 'background var(--duration-fast)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = confirmDanger ? '#e74c3c' : 'var(--color-accent-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = confirmDanger ? '#c0392b' : 'var(--color-accent)'}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
