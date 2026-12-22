import { useEffect, useMemo, useState } from 'react';

export default function InventarioPaciente() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/paciente/inventario')
      .then((res) => {
        if (!res.ok) throw new Error('No se pudo cargar el inventario');
        return res.json();
      })
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return items;
    return items.filter((row) =>
      [
        row.medicamento,
        row.principio_activo,
        row.concentracion,
        row.forma_farmaceutica,
        row.estado_paciente,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [items, busqueda]);

  const disponiblesCount = items.filter(
    (r) => String(r.estado_paciente || '').toUpperCase() === 'DISPONIBLE'
  ).length;

  const badgeStyle = (estado) => {
    const norm = String(estado || '').toUpperCase();
    if (norm === 'DISPONIBLE') {
      return {
        backgroundColor: 'rgba(20, 184, 166, 0.16)',
        color: '#5eead4',
        border: '1px solid rgba(45, 212, 191, 0.45)',
      };
    }
    return {
      backgroundColor: 'rgba(251, 191, 36, 0.15)',
      color: '#fcd34d',
      border: '1px solid rgba(251, 191, 36, 0.4)',
    };
  };

  if (loading) {
    return (
      <section style={{ padding: '24px', color: '#94a3b8' }}>
        Cargando disponibilidad farmacéutica...
      </section>
    );
  }

  if (error) {
    return (
      <section
        style={{
          padding: '16px 20px',
          borderRadius: '12px',
          backgroundColor: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(248, 113, 113, 0.4)',
          color: '#fca5a5',
        }}
      >
        <strong>Aviso:</strong> {error}
      </section>
    );
  }

  return (
    <section
      className="paciente-panel"
      style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
    >
      <style>{`
        .paciente-panel table,
        .paciente-panel thead,
        .paciente-panel tbody,
        .paciente-panel tr,
        .paciente-panel th,
        .paciente-panel td {
          writing-mode: horizontal-tb !important;
          transform: none !important;
          rotate: none !important;
        }
        .paciente-panel table {
          display: table !important;
          width: 100% !important;
          border-collapse: collapse !important;
        }
        .paciente-panel thead { display: table-header-group !important; }
        .paciente-panel tbody { display: table-row-group !important; }
        .paciente-panel tr { display: table-row !important; }
        .paciente-panel th,
        .paciente-panel td {
          display: table-cell !important;
          text-align: left !important;
          vertical-align: middle !important;
        }
      `}</style>

      <div
        style={{
          backgroundColor: '#161e2b',
          border: '1px solid #253244',
          borderRadius: '14px',
          padding: '18px 22px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#f8fafc' }}>
            Consulta de Disponibilidad para el Paciente
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: '#8da0b5' }}>
            Información orientativa de stock actual y próximo vencimiento (criterio FEFO).
          </p>
        </div>

        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar medicamento o droga..."
          style={{
            padding: '9px 12px',
            borderRadius: '8px',
            border: '1px solid #33455c',
            backgroundColor: '#0f141c',
            color: '#e6edf5',
            minWidth: '240px',
            fontSize: '0.9rem',
            outline: 'none',
          }}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
        }}
      >
        <div
          style={{
            backgroundColor: '#161e2b',
            border: '1px solid #253244',
            borderTop: '3px solid #38bdf8',
            borderRadius: '12px',
            padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: '0.8rem', color: '#8da0b5' }}>Total registros</div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, color: '#f8fafc' }}>
            {items.length}
          </div>
        </div>
        <div
          style={{
            backgroundColor: '#161e2b',
            border: '1px solid #253244',
            borderTop: '3px solid #2dd4bf',
            borderRadius: '12px',
            padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: '0.8rem', color: '#8da0b5' }}>Disponibles</div>
          <div style={{ fontSize: '1.45rem', fontWeight: 700, color: '#5eead4' }}>
            {disponiblesCount}
          </div>
        </div>
      </div>

      <div
        style={{
          overflowX: 'auto',
          border: '1px solid #253244',
          borderRadius: '14px',
          backgroundColor: '#161e2b',
        }}
      >
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.92rem',
            textAlign: 'left',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#1d2738', color: '#cbd5e1' }}>
              <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Medicamento</th>
              <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Principio activo</th>
              <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Concentración</th>
              <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Forma</th>
              <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Stock</th>
              <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Próx. vencimiento</th>
              <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '18px', textAlign: 'center', color: '#8da0b5' }}>
                  No se encontraron medicamentos con ese criterio.
                </td>
              </tr>
            ) : (
              filtrados.map((row) => (
                <tr
                  key={row.id_medicamento}
                  style={{ borderTop: '1px solid #253244', backgroundColor: '#161e2b' }}
                >
                  <td style={{ padding: '12px 14px', fontWeight: 600, color: '#f8fafc' }}>
                    {row.medicamento}
                  </td>
                  <td style={{ padding: '12px 14px', color: '#cbd5e1' }}>
                    {row.principio_activo}
                  </td>
                  <td style={{ padding: '12px 14px', color: '#cbd5e1', whiteSpace: 'nowrap' }}>
                    {row.concentracion}
                  </td>
                  <td style={{ padding: '12px 14px', color: '#cbd5e1' }}>
                    {row.forma_farmaceutica}
                  </td>
                  <td style={{ padding: '12px 14px', fontWeight: 600, color: '#f8fafc' }}>
                    {row.stock_disponible}
                  </td>
                  <td style={{ padding: '12px 14px', color: '#cbd5e1', whiteSpace: 'nowrap' }}>
                    {row.proximo_vencimiento ? row.proximo_vencimiento.slice(0, 10) : '-'}
                  </td>
                  <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                    <span
                      style={{
                        ...badgeStyle(row.estado_paciente),
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                      }}
                    >
                      {row.estado_paciente}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p style={{ margin: 0, fontSize: '0.82rem', color: '#8da0b5' }}>
        La dispensación efectiva queda sujeta a validación de receta médica y control farmacéutico.
      </p>
    </section>
  );
}