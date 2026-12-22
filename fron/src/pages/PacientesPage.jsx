import { useEffect, useState } from 'react';
import PacienteForm from '../components/pacientes/PacienteForm';
import Inventariopaciente from '../components/pacientes/Inventariopaciente';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function PacientesPage() {
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function cargarPacientes() {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API_BASE}/api/pacientes`);
      if (!res.ok) throw new Error('No se pudo obtener la lista de pacientes');
      const data = await res.json();
      setPacientes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar pacientes');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    cargarPacientes();
  }, []);

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Gestión de Pacientes</h2>
        <button
          type="button"
          onClick={cargarPacientes}
          className="px-3 py-1.5 rounded border text-sm"
        >
          Actualizar
        </button>
      </div>

      <PacienteForm apiBase={API_BASE} onCreado={cargarPacientes} />

      {error && <p className="text-red-400 text-sm">{error}</p>}

      {loading ? (
        <p className="text-sm opacity-75">Cargando pacientes...</p>
      ) : (
        <div className="overflow-x-auto border rounded">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b">
                <th className="p-2">DNI</th>
                <th className="p-2">Apellido y Nombre</th>
                <th className="p-2">Teléfono</th>
                <th className="p-2">Cobertura / Obra Social</th>
              </tr>
            </thead>
            <tbody>
              {pacientes.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-3 opacity-70">
                    No hay pacientes registrados.
                  </td>
                </tr>
              ) : (
                pacientes.map((p) => (
                  <tr key={p.id_paciente ?? p.dni} className="border-b">
                    <td className="p-2">{p.dni}</td>
                    <td className="p-2">
                      {p.apellido ? `${p.apellido}, ${p.nombre}` : p.nombre}
                    </td>
                    <td className="p-2">{p.telefono || '-'}</td>
                    <td className="p-2">{p.obra_social || p.cobertura || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <Inventariopaciente />
    </section>
  );
}