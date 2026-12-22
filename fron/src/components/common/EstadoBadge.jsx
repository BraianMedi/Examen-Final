export default function EstadoBadge({ estado }) {
  const key = String(estado || '').trim().toUpperCase();

  return (
    <span className="badge-estado">
      {key || 'SIN ESTADO'}
    </span>
  );
}