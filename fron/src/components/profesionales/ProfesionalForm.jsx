import { useState } from 'react';

const ESTADO_INICIAL = {
  dni: '',
  matricula: '',
  nombre: '',
  apellido: '',
  especialidad: '',
  rol: 'MEDICO',
  telefono: '',
  activo: true,
};

const INPUT_STYLE = {
  backgroundColor: '#101722',
  border: '1px solid #283649',
  borderRadius: '8px',
  color: '#e6edf5',
  padding: '9px 12px',
  fontSize: '0.92rem',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  colorScheme: 'dark',
};

export default function ProfesionalForm({ apiBase, onCreado }) {
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const baseUrl = (
    apiBase ||
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000'
  ).replace(/\/+$/, '');

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (
      !form.dni.trim() ||
      !form.matricula.trim() ||
      !form.nombre.trim() ||
      !form.apellido.trim()
    ) {
      setError('DNI, matrícula, nombre y apellido son obligatorios.');
      return;
    }

    try {
      setEnviando(true);
      const res = await fetch(`${baseUrl}/api/profesionales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dni: form.dni.trim(),
          matricula: form.matricula.trim(),
          nombre: form.nombre.trim(),
          apellido: form.apellido.trim(),
          especialidad: form.especialidad.trim() || null,
          rol: form.rol,
          telefono: form.telefono.trim() || null,
          activo: form.activo,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo registrar el profesional');
      }

      setForm(ESTADO_INICIAL);
      setMensaje('Profesional registrado correctamente.');
      onCreado?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '12px',
        padding: '18px',
        borderRadius: '14px',
        border: '1px solid #253244',
        backgroundColor: '#161e2b',
      }}
    >
      <input
        name="dni"
        placeholder="DNI *"
        value={form.dni}
        onChange={handleChange}
        style={INPUT_STYLE}
      />
      <input
        name="matricula"
        placeholder="Matrícula *"
        value={form.matricula}
        onChange={handleChange}
        style={INPUT_STYLE}
      />
      <input
        name="nombre"
        placeholder="Nombre *"
        value={form.nombre}
        onChange={handleChange}
        style={INPUT_STYLE}
      />
      <input
        name="apellido"
        placeholder="Apellido *"
        value={form.apellido}
        onChange={handleChange}
        style={INPUT_STYLE}
      />
      <input
        name="especialidad"
        placeholder="Especialidad"
        value={form.especialidad}
        onChange={handleChange}
        style={INPUT_STYLE}
      />
      <select
        name="rol"
        value={form.rol}
        onChange={handleChange}
        style={INPUT_STYLE}
      >
        <option value="MEDICO">MEDICO</option>
        <option value="FARMACEUTICO">FARMACEUTICO</option>
        <option value="ADMINISTRATIVO">ADMINISTRATIVO</option>
      </select>
      <input
        name="telefono"
        placeholder="Teléfono"
        value={form.telefono}
        onChange={handleChange}
        style={INPUT_STYLE}
      />

      <div
        style={{
          gridColumn: '1 / -1',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          flexWrap: 'wrap',
        }}
      >
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.88rem',
            color: '#cbd5e1',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            name="activo"
            checked={form.activo}
            onChange={handleChange}
          />
          Activo
        </label>

        <button
          type="submit"
          disabled={enviando}
          style={{
            padding: '9px 16px',
            borderRadius: '10px',
            border: 'none',
            backgroundColor: '#14b8a6',
            color: '#071314',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {enviando ? 'Guardando...' : 'Registrar profesional'}
        </button>

        {mensaje && <span style={{ color: '#34d399', fontSize: '0.88rem' }}>{mensaje}</span>}
        {error && <span style={{ color: '#f87171', fontSize: '0.88rem' }}>{error}</span>}
      </div>
    </form>
  );
}