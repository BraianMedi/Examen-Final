import { useEffect, useState } from 'react';
import { listarLotesFefo } from '../../api/dispensacionesApi';
import AlertBanner from '../common/AlertBanner';

function diasHasta(fechaStr) {
  if (!fechaStr) return null;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const soloFecha = String(fechaStr).slice(0, 10);
  const venc = new Date(`${soloFecha}T00:00:00`);
  if (Number.isNaN(venc.getTime())) return null;

  return Math.ceil((venc - hoy) / (1000 * 60 * 60 * 24));
}

export default function LoteFefoTable({ idMedicamento, refreshKey = 0 }) {
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const idNum = Number(idMedicamento);
  const idValido = Boolean(idMedicamento) && Number.isInteger(idNum) && idNum > 0;

  useEffect(() => {
    if (!idValido) {
      setLotes([]);
      setError('');
      return;
    }

    let active = true;

    async function cargar() {
      setLoading(true);
      setError('');
      try {
        const data = await listarLotesFefo(idNum);
        if (!active) return;
        const lista = Array.isArray(data) ? data : data.lotes || data.data || [];
        setLotes(lista);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'No se pudieron consultar los lotes FEFO.');
      } finally {
        if (active) setLoading(false);
      }
    }

    cargar();
    return () => {
      active = false;
    };
  }, [idNum, idValido, refreshKey]);

  if (!idValido) {
    return <p>Seleccioná o ingresá un ID de medicamento válido (mayor a 0) para ver los lotes FEFO.</p>;
  }

  return (
    <div>
      <h4>Lotes FEFO (Medicamento #{idNum})</h4>
      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <p>Cargando lotes...</p>
      ) : lotes.length === 0 ? (
        <p>No hay lotes disponibles para este medicamento.</p>
      ) : (
        <table border="1" cellPadding="8" cellSpacing="0" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Lote</th>
              <th>Vencimiento</th>
              <th>Stock Disponible</th>
              <th>Alerta</th>
            </tr>
          </thead>
          <tbody>
            {lotes.map((lote, idx) => {
              const id = lote.id_lote ?? lote.id ?? idx;
              const dias = diasHasta(lote.fecha_vencimiento);
              let alerta = 'OK';
              let bg = 'transparent';

              if (dias !== null && dias < 0) {
                alerta = 'VENCIDO';
                bg = '#fce8e6';
              } else if (dias !== null && dias <= 30) {
                alerta = `Vence en ${dias}d`;
                bg = '#fef7e0';
              }

              return (
                <tr key={id} style={{ backgroundColor: bg }}>
                  <td>{lote.codigo_lote ?? lote.numero_lote ?? id}</td>
                  <td>{String(lote.fecha_vencimiento || '').slice(0, 10)}</td>
                  <td>{lote.cantidad_disponible ?? lote.stock ?? 0}</td>
                  <td>{alerta}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}