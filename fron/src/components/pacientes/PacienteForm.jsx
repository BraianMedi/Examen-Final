import { useState } from 'react';

const ESTADO_INICIAL = {
  dni: '',
  nombre: '',
  apellido: '',
  fecha_nacimiento: '',
  telefono: '',
  obra_social: '',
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

export default function PacienteForm({ apiBase, onCreado }) {
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (!form.dni.trim() || !form.nombre.trim()) {
      setError('DNI y nombre son obligatorios.');
      return;
    }

    try {
      setEnviando(true);
      const res = await fetch(`${apiBase}/api/pacientes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dni: form.dni.trim(),
          nombre: form.nombre.trim(),
          apellido: form.apellido.trim() || null,
          fecha_nacimiento: form.fecha_nacimiento || null,
          telefono: form.telefono.trim() || null,
          obra_social: form.obra_social.trim() || null,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo registrar el paciente');
      }

      setForm(ESTADO_INICIAL);
      setMensaje('Paciente registrado correctamente.');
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
      <input name="dni" placeholder="DNI *" value={form.dni} onChange={handleChange} style={INPUT_STYLE} />
      <input name="nombre" placeholder="Nombre *" value={form.nombre} onChange={handleChange} style={INPUT_STYLE} />
      <input name="apellido" placeholder="Apellido" value={form.apellido} onChange={handleChange} style={INPUT_STYLE} />
      <input type="date" name="fecha_nacimiento" value={form.fecha_nacimiento} onChange={handleChange} style={INPUT_STYLE} />
      <input name="telefono" placeholder="Teléfono" value={form.telefono} onChange={handleChange} style={INPUT_STYLE} />
      <input name="obra_social" placeholder="Obra social" value={form.obra_social} onChange={handleChange} style={INPUT_STYLE} />

      <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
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
          {enviando ? 'Guardando...' : 'Registrar paciente'}
        </button>
        {mensaje && <span style={{ color: '#34d399', fontSize: '0.88rem' }}>{mensaje}</span>}
        {error && <span style={{ color: '#f87171', fontSize: '0.88rem' }}>{error}</span>}
      </div>
    </form>
  );
}