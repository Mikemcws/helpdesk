const PRIORITY_MAP = {
  BAIXA: { label: 'Baixa', color: 'var(--text-muted)' },
  MEDIA: { label: 'Média', color: 'var(--info)' },
  ALTA: { label: 'Alta', color: 'var(--warning)' },
  URGENTE: { label: 'Urgente', color: 'var(--danger)' },
};

export default function PriorityBadge({ priority }) {
  const info = PRIORITY_MAP[priority] || { label: priority, color: 'var(--text-muted)' };
  return (
    <span
      className="mono"
      style={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        color: info.color,
      }}
    >
      {info.label}
    </span>
  );
}

export { PRIORITY_MAP };
