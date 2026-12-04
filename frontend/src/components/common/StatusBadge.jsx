export function StatusBadge({ status }) {
  const normalized = String(status || '').toLowerCase();

  if (['supported', 'confirmed', 'confirmed by client', 'approved', 'completed', 'active'].includes(normalized)) {
    return (
      <span
        className="badge"
        style={{
          background: '#30312E',
          color: '#FFFFFF',
          border: '1px solid #30312E',
        }}
      >
        {status}
      </span>
    );
  }
  if (['needs review', 'pending', 'unclear', 'ai recommendation'].includes(normalized)) {
    return (
      <span
        className="badge"
        style={{
          background: 'var(--accent-primary-dim)',
          color: 'var(--ai-advisory)',
          border: '1px solid var(--accent-primary-border)',
        }}
      >
        {status}
      </span>
    );
  }
  return <span className="badge badge-neutral">{status}</span>;
}
