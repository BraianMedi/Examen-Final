export function formatearFecha(valor) {
  if (!valor) return '—';
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return String(valor);

  return fecha.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function claseBadgeEstado(estado) {
  const normalizado = String(estado || '').trim().toUpperCase();

  switch (normalizado) {
    case 'DISPENSADA':
      return 'badge-estado badge-dispensada';
    case 'PARCIAL':
      return 'badge-estado badge-parcial';
    case 'VENCIDA':
      return 'badge-estado badge-vencida';
    case 'EMITIDA':
    default:
      return 'badge-estado badge-emitida';
  }
}