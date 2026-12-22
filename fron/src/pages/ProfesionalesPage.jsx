import { useEffect, useState, useMemo } from 'react';
import ProfesionalForm from '../components/profesionales/ProfesionalForm';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function ProfesionalesPage() {
  const [profesionales, setProfesionales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState('todos'); // 'todos' | 'activos' | 'inactivos'

  async function cargarProfesionales() {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API_BASE}/api/profesionales`);
      if (!res.ok) throw new Error('No se pudo obtener la lista de profesionales');
      const data = await res.json();
      setProfesionales(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar profesionales');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    cargarProfesionales();
  }, []);

  const profesionalesFiltrados = useMemo(() => {
    return profesionales.filter((prof) => {
      const estaActivo = prof.activo !== false;
      if (filtro === 'activos') return estaActivo;
      if (filtro === 'inactivos') return !estaActivo;
      return true;
    });
  }, [profesionales, filtro]);

  const btnStyle = (activo) => ({
    padding: '6px 14px',
    borderRadius: '8px',
    border: '1px solid #33455c',
    fontSize: '0.85rem',
    fontWeight: activo ? 700 : 500,
    backgroundColor: activo ? '#14b8a6' : '#1e293b',
    color: activo ? '#071314' : '#e2e8f0',
    cursor: 'pointer',
  });

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.35rem', color: '#f8fafc' }}>
            Gestión de Profesionales
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#8da0b5' }}>
            Alta y consulta del equipo habilitado para prescribir o dispensar.
          </p>
        </div>
        <button
          type="button"
          onClick={cargarProfesionales}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid #33455c',
            backgroundColor: '#1e293b',
            color: '#e2e8f0',
            fontWeight: 600,
            fontSize: '0.86rem',
            cursor: 'pointer',
          }}
        >
          Actualizar
        </button>
      </div>

      <ProfesionalForm apiBase={API_BASE} onCreado={cargarProfesionales} />

      {/* Barra de Filtros */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 14px',
          backgroundColor: '#161e2b',
          border: '1px solid #253244',
          borderRadius: '12px',
        }}
      >
        <span style={{ fontSize: '0.85rem', color: '#94a3b8', marginRight: '6px' }}>
          Filtrar estado:
        </span>
        <button
          type="button"
          onClick={() => setFiltro('todos')}
          style={btnStyle(filtro === 'todos')}
        >
          Todos
        </button>
        <button
          type="button"
          onClick={() => setFiltro('activos')}
          style={btnStyle(filtro === 'activos')}
        >
          Activos
        </button>
        <button
          type="button"
          onClick={() => setFiltro('inactivos')}
          style={btnStyle(filtro === 'inactivos')}
        >
          Inactivos
        </button>
      </div>

      {error && <p style={{ color: '#f87171', fontSize: '0.9rem', margin: 0 }}>{error}</p>}

      {loading ? (
        <p style={{ color: '#8da0b5', fontSize: '0.9rem', margin: 0 }}>
          Cargando profesionales...
        </p>
      ) : (
        <div
          style={{
            overflowX: 'auto',
            borderRadius: '14px',
            border: '1px solid #253244',
            backgroundColor: '#161e2b',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #253244', color: '#94a3b8', textAlign: 'left' }}>
                <th style={{ padding: '12px 14px' }}>Matrícula</th>
                <th style={{ padding: '12px 14px' }}>Apellido y Nombre</th>
                <th style={{ padding: '12px 14px' }}>Rol</th>
                <th style={{ padding: '12px 14px' }}>Especialidad</th>
                <th style={{ padding: '12px 14px' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {profesionalesFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '16px 14px', color: '#8da0b5' }}>
                    No se encontraron profesionales con ese filtro.
                  </td>
                </tr>
              ) : (
                profesionalesFiltrados.map((prof) => {
                  const estaActivo = prof.activo !== false;
                  return (
                    <tr
                      key={prof.id_profesional ?? prof.matricula}
                      style={{ borderBottom: '1px solid #1f2b3b' }}
                    >
                      <td style={{ padding: '12px 14px' }}>{prof.matricula}</td>
                      <td style={{ padding: '12px 14px' }}>
                        {prof.apellido ? `${prof.apellido}, ${prof.nombre}` : prof.nombre}
                      </td>
                      <td style={{ padding: '12px 14px' }}>{prof.rol || '-'}</td>
                      <td style={{ padding: '12px 14px' }}>{prof.especialidad || '-'}</td>
                      <td style={{ padding: '12px 14px' }}>
                        <span
                          style={{
                            padding: '3px 9px',
                            borderRadius: '999px',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            backgroundColor: estaActivo ? 'rgba(20, 184, 166, 0.16)' : 'rgba(248, 113, 113, 0.16)',
                            color: estaActivo ? '#2dd4bf' : '#f87171',
                          }}
                        >
                          {estaActivo ? 'ACTIVO' : 'INACTIVO'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}