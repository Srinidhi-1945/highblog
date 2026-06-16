import React from 'react';

/* ── Button ─────────────────────────────────────────────── */
const variantMap = {
  primary:  { bg: '#1a1208', color: '#fff',     border: 'transparent' },
  gold:     { bg: '#c9a84c', color: '#fff',     border: 'transparent' },
  outline:  { bg: 'transparent', color: '#1a1208', border: '#ddd5c0'  },
  danger:   { bg: 'transparent', color: '#c0392b', border: '#e8c5c0'  },
  ghost:    { bg: 'transparent', color: '#8a7f6e', border: 'transparent' },
};

export function Button({
  children, variant = 'primary', size = 'md', disabled, loading, onClick, type = 'button', style = {}
}) {
  const v = variantMap[variant] || variantMap.primary;
  const pad = size === 'sm' ? '5px 12px' : size === 'lg' ? '12px 28px' : '9px 20px';
  const fs  = size === 'sm' ? '13px' : size === 'lg' ? '16px' : '14px';
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: pad, fontSize: fs, fontWeight: 500,
        borderRadius: 6, border: `1.5px solid ${v.border}`,
        background: v.bg, color: v.color,
        cursor: (disabled || loading) ? 'not-allowed' : 'pointer',
        opacity: (disabled || loading) ? 0.6 : 1,
        transition: 'all .15s',
        fontFamily: "'DM Sans', sans-serif",
        ...style,
      }}
    >
      {loading ? <Spinner size={14} color={v.color} /> : null}
      {children}
    </button>
  );
}

/* ── Spinner ─────────────────────────────────────────────── */
export function Spinner({ size = 20, color = '#c9a84c' }) {
  return (
    <span style={{
      display: 'inline-block', width: size, height: size,
      border: `2px solid ${color}33`,
      borderTop: `2px solid ${color}`,
      borderRadius: '50%',
      animation: 'spin .7s linear infinite',
      flexShrink: 0,
    }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </span>
  );
}

/* ── FormField ───────────────────────────────────────────── */
export function FormField({ label, error, children }) {
  return (
    <div style={{ marginBottom: '1.2rem' }}>
      {label && (
        <label style={{
          display: 'block', fontSize: 12, fontWeight: 500,
          color: '#8a7f6e', marginBottom: 6,
          textTransform: 'uppercase', letterSpacing: '0.05em',
        }}>
          {label}
        </label>
      )}
      {children}
      {error && (
        <p style={{ fontSize: 13, color: '#c0392b', marginTop: 5 }}>{error}</p>
      )}
    </div>
  );
}

/* ── Input ───────────────────────────────────────────────── */
export function Input({ error, style = {}, ...props }) {
  return (
    <input
      style={{
        width: '100%', padding: '10px 14px',
        border: `1.5px solid ${error ? '#c0392b' : '#ddd5c0'}`,
        borderRadius: 6, fontSize: 15, background: '#fff',
        color: '#1a1208', outline: 'none',
        transition: 'border .15s',
        ...style,
      }}
      onFocus={e => e.target.style.borderColor = error ? '#c0392b' : '#c9a84c'}
      onBlur={e => e.target.style.borderColor = error ? '#c0392b' : '#ddd5c0'}
      {...props}
    />
  );
}

/* ── Textarea ────────────────────────────────────────────── */
export function Textarea({ error, style = {}, ...props }) {
  return (
    <textarea
      style={{
        width: '100%', padding: '10px 14px',
        border: `1.5px solid ${error ? '#c0392b' : '#ddd5c0'}`,
        borderRadius: 6, fontSize: 15, background: '#fff',
        color: '#1a1208', outline: 'none', resize: 'vertical',
        minHeight: 220, lineHeight: 1.7,
        transition: 'border .15s', fontFamily: "'DM Sans', sans-serif",
        ...style,
      }}
      onFocus={e => e.target.style.borderColor = error ? '#c0392b' : '#c9a84c'}
      onBlur={e => e.target.style.borderColor = error ? '#c0392b' : '#ddd5c0'}
      {...props}
    />
  );
}

/* ── Select ──────────────────────────────────────────────── */
export function Select({ children, style = {}, ...props }) {
  return (
    <select
      style={{
        width: '100%', padding: '10px 14px',
        border: '1.5px solid #ddd5c0', borderRadius: 6,
        fontSize: 15, background: '#fff', color: '#1a1208',
        outline: 'none', cursor: 'pointer',
        ...style,
      }}
      {...props}
    >
      {children}
    </select>
  );
}

/* ── Avatar ──────────────────────────────────────────────── */
export function Avatar({ name = '', size = 32 }) {
  const initials = name.split(' ').map(w => w[0] || '').join('').toUpperCase().slice(0, 2) || '?';
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: '#f2ede2', border: '1.5px solid #ddd5c0',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.34, fontWeight: 600, color: '#8a7f6e',
      flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

/* ── Tag badge ───────────────────────────────────────────── */
export function TagBadge({ tag }) {
  if (!tag) return null;
  return (
    <span style={{
      display: 'inline-block', padding: '2px 10px',
      background: '#f2ede2', border: '1px solid #ddd5c0',
      borderRadius: 20, fontSize: 12, color: '#8a7f6e',
    }}>
      {tag}
    </span>
  );
}

/* ── Confirm modal ───────────────────────────────────────── */
export function ConfirmModal({ title, message, onConfirm, onCancel }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(26,18,8,0.45)',
        zIndex: 1000, display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '1rem',
      }}
      onClick={onCancel}
    >
      <div
        style={{
          background: '#fff', borderRadius: 12, padding: '2rem',
          maxWidth: 400, width: '100%', border: '1.5px solid #ddd5c0',
          boxShadow: '0 8px 32px rgba(26,18,8,0.15)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <h3 style={{ fontFamily: "'Lora',serif", marginBottom: 8 }}>{title}</h3>
        <p style={{ color: '#8a7f6e', fontSize: 14, marginBottom: '1.5rem' }}>{message}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm}>Delete</Button>
        </div>
      </div>
    </div>
  );
}

/* ── Empty state ─────────────────────────────────────────── */
export function EmptyState({ icon = '✍', title, subtitle, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#8a7f6e' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.4 }}>{icon}</div>
      <h3 style={{ fontFamily: "'Lora',serif", fontSize: '1.4rem', color: '#1a1208', marginBottom: '0.5rem' }}>{title}</h3>
      {subtitle && <p style={{ fontSize: 14, marginBottom: '1.2rem' }}>{subtitle}</p>}
      {action}
    </div>
  );
}
