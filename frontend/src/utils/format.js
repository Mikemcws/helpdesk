export function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString.replace(' ', 'T') + (isoString.includes('Z') ? '' : ''));
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function shortId(id) {
  if (!id) return '';
  return id.slice(0, 8).toUpperCase();
}
