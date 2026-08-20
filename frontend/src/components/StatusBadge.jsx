const STATUS_MAP = {
  ABERTO: { label: 'Aberto', color: 'var(--info)' },
  EM_ANDAMENTO: { label: 'Em andamento', color: 'var(--accent-dark)' },
  AGUARDANDO_CLIENTE: { label: 'Aguardando cliente', color: 'var(--wait)' },
  RESOLVIDO: { label: 'Resolvido', color: 'var(--success)' },
  FECHADO: { label: 'Fechado', color: 'var(--text-muted)' },
};

export default function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || { label: status, color: 'var(--text-muted)' };
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 10px',
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        color: info.color,
        background: `color-mix(in srgb, ${info.color} 12%, white)`,
        border: `1px solid color-mix(in srgb, ${info.color} 35%, white)`,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: info.color }} />
      {info.label}
    </span>
  );
}

export { STATUS_MAP };
