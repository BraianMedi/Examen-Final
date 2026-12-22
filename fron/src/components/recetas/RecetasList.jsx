import { useEffect, useState } from 'react';
import { listarRecetas } from '../../api/recetasApi';
import AlertBanner from '../common/AlertBanner';
import EstadoBadge from '../common/EstadoBadge';
import { formatearFecha } from '../../utils/formatoTabla';

export default function RecetasList({ refreshKey = 0, onSeleccionar }) {
  const [recetas, setRecetas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function cargar() {
      setLoading(true);
      setError('');
      try {
        const data = await listarRecetas();
        if (!active) return;
        const lista = Array.isArray(data) ? data : data.recetas || data.data || [];
        setRecetas(lista);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'No se pudieron cargar las recetas.');
      } finally {
        if (active) setLoading(false);
      }
    }

    cargar();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3>Recetas Emitidas</h3>
      </div>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <p>Cargando recetas...</p>
      ) : recetas.length === 0 ? (
        <p>No hay recetas emitidas actualmente.</p>
      ) : (
        <div className="table-container">
          <table className="fefo-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Código</th>
                <th>Paciente</th>
                <th>Médico</th>
                <th>Medicamento</th>
                <th>Cantidad</th>
                <th>Vencimiento</th>
                <th>Estado</th>
                {onSeleccionar && <th>Acción</th>}
              </tr>
            </thead>
            <tbody>
              {recetas.map((r) => {
                const id = r.id_receta ?? r.id;
                return (
                  <tr key={id}>
                    <td>{id}</td>
                    <td>{r.codigo_receta}</td>
                    <td>{r.id_paciente}</td>
                    <td>{r.id_profesional}</td>
                    <td>{r.id_medicamento}</td>
                    <td>{r.cantidad_prescripta}</td>
                    <td>{formatearFecha(r.fecha_vencimiento)}</td>
                    <td>
                      <EstadoBadge estado={r.estado} />
                    </td>
                    {onSeleccionar && (
                      <td>
                        <button
                          type="button"
                          className="btn-accion"
                          onClick={() => onSeleccionar(r)}
                        >
                          Dispensar
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}