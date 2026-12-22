import { useEffect, useMemo, useState } from 'react';

const API = 'http://localhost:5000';

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '8px',
  border: '1px solid #33455c',
  backgroundColor: '#0f141c',
  color: '#e6edf5',
  fontSize: '0.9rem',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  fontSize: '0.84rem',
  fontWeight: 600,
  color: '#cbd5e1',
};

export default function FarmaciaPage() {
  const [subVista, setSubVista] = useState('lotes');
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const [codigoReceta, setCodigoReceta] = useState('');
  const [resultado, setResultado] = useState(null);
  const [dispensando, setDispensando] = useState(false);

  const [loteForm, setLoteForm] = useState({
    numero_lote: '',
    id_medicamento: '',
    cantidad_disponible: '',
    fecha_vencimiento: '',
    estado_lote: 'DISPONIBLE',
  });
  const [guardandoLote, setGuardandoLote] = useState(false);

  const [medForm, setMedForm] = useState({
    nombre: '',
    principio_activo: '',
    concentracion: '',
    forma_farmaceutica: '',
    stock_minimo: '10',
  });
  const [guardandoMed, setGuardandoMed] = useState(false);

  const cargarLotes = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/api/lotes`);
      if (!res.ok) throw new Error('No se pudieron cargar los lotes');
      const data = await res.json();
      setLotes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarLotes();
  }, []);

  const lotesFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return lotes;
    return lotes.filter((lote) =>
      [
        lote.numero_lote,
        lote.codigo_lote,
        lote.medicamento,
        lote.nombre_medicamento,
        lote.estado_lote,
        lote.estado,
        lote.cantidad_disponible,
      ]
        .filter((val) => val !== null && val !== undefined)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [lotes, busqueda]);

  const handleDispensar = async (e) => {
    e.preventDefault();
    if (!codigoReceta.trim()) return;
    setDispensando(true);
    setResultado(null);

    try {
      const res = await fetch(`${API}/api/dispensaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo_receta: codigoReceta.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || 'No se pudo dispensar la receta');
      }
      setResultado({ ok: true, msg: data.message || 'Dispensación registrada bajo criterio FEFO.' });
      setCodigoReceta('');
      cargarLotes();
    } catch (err) {
      setResultado({ ok: false, msg: err.message });
    } finally {
      setDispensando(false);
    }
  };

  const handleCrearLote = async (e) => {
    e.preventDefault();
    setGuardandoLote(true);
    setResultado(null);

    const numero = loteForm.numero_lote.trim();
    const cantidad = Number(loteForm.cantidad_disponible);

    try {
      const res = await fetch(`${API}/api/lotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          numero_lote: numero,
          codigo_lote: numero,
          id_medicamento: Number(loteForm.id_medicamento),
          cantidad_disponible: cantidad,
          cantidad_actual: cantidad,
          fecha_vencimiento: loteForm.fecha_vencimiento,
          estado_lote: loteForm.estado_lote,
          estado: loteForm.estado_lote,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || 'No se pudo registrar el lote');
      }
      setResultado({ ok: true, msg: `Lote ${numero} agregado.` });
      setLoteForm({
        numero_lote: '',
        id_medicamento: '',
        cantidad_disponible: '',
        fecha_vencimiento: '',
        estado_lote: 'DISPONIBLE',
      });
      setSubVista('lotes');
      cargarLotes();
    } catch (err) {
      setResultado({ ok: false, msg: err.message });
    } finally {
      setGuardandoLote(false);
    }
  };

  const handleCrearMedicamento = async (e) => {
    e.preventDefault();
    setGuardandoMed(true);
    setResultado(null);

    try {
      const res = await fetch(`${API}/api/medicamentos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: medForm.nombre.trim(),
          principio_activo: medForm.principio_activo.trim(),
          concentracion: medForm.concentracion.trim(),
          forma_farmaceutica: medForm.forma_farmaceutica.trim(),
          stock_minimo: Number(medForm.stock_minimo) || 0,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || 'No se pudo registrar el medicamento');
      }
      setResultado({ ok: true, msg: `Medicamento ${medForm.nombre} guardado.` });
      setMedForm({
        nombre: '',
        principio_activo: '',
        concentracion: '',
        forma_farmaceutica: '',
        stock_minimo: '10',
      });
    } catch (err) {
      setResultado({ ok: false, msg: err.message });
    } finally {
      setGuardandoMed(false);
    }
  };

  return (
    <section
      className="farmacia-panel"
      style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
    >
      <style>{`
        .farmacia-panel table,
        .farmacia-panel thead,
        .farmacia-panel tbody,
        .farmacia-panel tr,
        .farmacia-panel th,
        .farmacia-panel td {
          writing-mode: horizontal-tb !important;
          transform: none !important;
          rotate: none !important;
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
          gap: '14px',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#f8fafc' }}>
            Panel Farmacia — Dispensación FEFO
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#8da0b5' }}>
            Control de lotes, altas de inventario y despacho por próximo vencimiento.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            ['lotes', 'Lotes y Dispensar'],
            ['nuevo-lote', '+ Agregar Lote'],
            ['nuevo-med', '+ Medicamento'],
          ].map(([id, label]) => {
            const activa = subVista === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setResultado(null);
                  setSubVista(id);
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: activa ? 'none' : '1px solid #33455c',
                  backgroundColor: activa ? '#14b8a6' : '#0f141c',
                  color: activa ? '#071314' : '#cbd5e1',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {resultado && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: resultado.ok
              ? 'rgba(20, 184, 166, 0.14)'
              : 'rgba(239, 68, 68, 0.14)',
            border: resultado.ok
              ? '1px solid rgba(45, 212, 191, 0.4)'
              : '1px solid rgba(248, 113, 113, 0.4)',
            color: resultado.ok ? '#5eead4' : '#fca5a5',
            fontSize: '0.9rem',
          }}
        >
          {resultado.msg}
        </div>
      )}

      {subVista === 'lotes' && (
        <>
          <div
            style={{
              backgroundColor: '#161e2b',
              border: '1px solid #253244',
              borderRadius: '14px',
              padding: '14px 18px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar lote o medicamento..."
              style={{ ...inputStyle, maxWidth: '300px' }}
            />

            <form onSubmit={handleDispensar} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={codigoReceta}
                onChange={(e) => setCodigoReceta(e.target.value)}
                placeholder="Código de receta (ej: REC-001)"
                style={{ ...inputStyle, width: '220px' }}
              />
              <button
                type="submit"
                disabled={dispensando}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#14b8a6',
                  color: '#071314',
                  fontWeight: 700,
                  cursor: dispensando ? 'not-allowed' : 'pointer',
                }}
              >
                {dispensando ? 'Procesando...' : 'Dispensar'}
              </button>
            </form>
          </div>

          <div
            style={{
              overflowX: 'auto',
              backgroundColor: '#161e2b',
              border: '1px solid #253244',
              borderRadius: '14px',
            }}
          >
            {loading ? (
              <div style={{ padding: '20px', color: '#8da0b5' }}>Cargando lotes...</div>
            ) : error ? (
              <div style={{ padding: '20px', color: '#fca5a5' }}>Aviso: {error}</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: '#1d2738', color: '#cbd5e1' }}>
                    <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Lote</th>
                    <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Medicamento</th>
                    <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Cantidad</th>
                    <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Vencimiento</th>
                    <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {lotesFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ padding: '18px', textAlign: 'center', color: '#8da0b5' }}>
                        No hay lotes que coincidan.
                      </td>
                    </tr>
                  ) : (
                    lotesFiltrados.map((lote, idx) => (
                      <tr
                        key={lote.id_lote ?? lote.id ?? idx}
                        style={{ borderTop: '1px solid #253244' }}
                      >
                        <td style={{ padding: '12px 14px', fontWeight: 600, color: '#f8fafc' }}>
                          {lote.numero_lote ?? lote.codigo_lote ?? lote.id_lote}
                        </td>
                        <td style={{ padding: '12px 14px', color: '#cbd5e1' }}>
                          {lote.medicamento ?? lote.nombre_medicamento ?? lote.id_medicamento}
                        </td>
                        <td style={{ padding: '12px 14px', fontWeight: 600, color: '#f8fafc' }}>
                          {lote.cantidad_disponible ?? lote.cantidad_actual ?? lote.stock ?? lote.cantidad ?? '-'}
                        </td>
                        <td style={{ padding: '12px 14px', color: '#cbd5e1', whiteSpace: 'nowrap' }}>
                          {lote.fecha_vencimiento ? String(lote.fecha_vencimiento).slice(0, 10) : '-'}
                        </td>
                        <td style={{ padding: '12px 14px', color: '#5eead4' }}>
                          {lote.estado_lote ?? lote.estado ?? 'ACTIVO'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {subVista === 'nuevo-lote' && (
        <form
          onSubmit={handleCrearLote}
          style={{
            backgroundColor: '#161e2b',
            border: '1px solid #253244',
            borderRadius: '14px',
            padding: '20px 22px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '14px',
          }}
        >
          <label style={labelStyle}>
            Número de Lote
            <input
              type="text"
              required
              value={loteForm.numero_lote}
              onChange={(e) => setLoteForm({ ...loteForm, numero_lote: e.target.value })}
              placeholder="LOT-2027-B"
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            ID Medicamento
            <input
              type="number"
              required
              value={loteForm.id_medicamento}
              onChange={(e) => setLoteForm({ ...loteForm, id_medicamento: e.target.value })}
              placeholder="1"
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            Cantidad Disponible
            <input
              type="number"
              min="1"
              required
              value={loteForm.cantidad_disponible}
              onChange={(e) => setLoteForm({ ...loteForm, cantidad_disponible: e.target.value })}
              placeholder="50"
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            Fecha de Vencimiento
            <input
              type="date"
              required
              value={loteForm.fecha_vencimiento}
              onChange={(e) => setLoteForm({ ...loteForm, fecha_vencimiento: e.target.value })}
              style={inputStyle}
            />
          </label>
          <div style={{ gridColumn: '1 / -1' }}>
            <button
              type="submit"
              disabled={guardandoLote}
              style={{
                padding: '10px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#14b8a6',
                color: '#071314',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {guardandoLote ? 'Guardando...' : 'Guardar Lote'}
            </button>
          </div>
        </form>
      )}

      {subVista === 'nuevo-med' && (
        <form
          onSubmit={handleCrearMedicamento}
          style={{
            backgroundColor: '#161e2b',
            border: '1px solid #253244',
            borderRadius: '14px',
            padding: '20px 22px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '14px',
          }}
        >
          <label style={labelStyle}>
            Nombre Comercial
            <input
              type="text"
              required
              value={medForm.nombre}
              onChange={(e) => setMedForm({ ...medForm, nombre: e.target.value })}
              placeholder="Amoxidal"
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            Principio Activo
            <input
              type="text"
              required
              value={medForm.principio_activo}
              onChange={(e) => setMedForm({ ...medForm, principio_activo: e.target.value })}
              placeholder="Amoxicilina"
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            Concentración
            <input
              type="text"
              required
              value={medForm.concentracion}
              onChange={(e) => setMedForm({ ...medForm, concentracion: e.target.value })}
              placeholder="500 mg"
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            Forma Farmacéutica
            <input
              type="text"
              required
              value={medForm.forma_farmaceutica}
              onChange={(e) => setMedForm({ ...medForm, forma_farmaceutica: e.target.value })}
              placeholder="Comprimidos"
              style={inputStyle}
            />
          </label>
          <div style={{ gridColumn: '1 / -1' }}>
            <button
              type="submit"
              disabled={guardandoMed}
              style={{
                padding: '10px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#14b8a6',
                color: '#071314',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {guardandoMed ? 'Guardando...' : 'Guardar Medicamento'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}