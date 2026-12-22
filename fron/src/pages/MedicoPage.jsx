import { useState } from 'react';

const API = 'http://localhost:5000';

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #33455c',
  backgroundColor: '#0f141c',
  color: '#e6edf5',
  fontSize: '0.92rem',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  fontSize: '0.85rem',
  fontWeight: 600,
  color: '#cbd5e1',
};

export default function MedicoPage() {
  const [form, setForm] = useState({
    codigo_receta: '',
    id_paciente: '',
    id_profesional: '',
    id_medicamento: '',
    cantidad: '1',
    indicaciones: '',
  });
  const [estado, setEstado] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setEstado(null);

    try {
      const res = await fetch(`${API}/api/recetas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigo_receta: form.codigo_receta.trim(),
          id_paciente: Number(form.id_paciente),
          id_profesional: Number(form.id_profesional),
          id_medicamento: Number(form.id_medicamento),
          cantidad: Number(form.cantidad) || 1,
          indicaciones: form.indicaciones.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || 'No se pudo emitir la receta');
      }

      setEstado({
        ok: true,
        msg: `Receta ${data.codigo_receta || form.codigo_receta} registrada correctamente.`,
      });
      setForm((prev) => ({
        ...prev,
        codigo_receta: '',
        indicaciones: '',
      }));
    } catch (err) {
      setEstado({ ok: false, msg: err.message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section
      style={{
        backgroundColor: '#161e2b',
        border: '1px solid #253244',
        borderRadius: '16px',
        padding: '22px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
      }}
    >
      <div style={{ borderBottom: '1px solid #253244', paddingBottom: '12px' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#f8fafc' }}>
          Panel Médico — Prescripción
        </h2>
        <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#8da0b5' }}>
          Emitir receta electrónica vinculada a paciente, profesional y medicamento.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
        }}
      >
        <label style={labelStyle}>
          Código de Receta
          <input
            type="text"
            name="codigo_receta"
            value={form.codigo_receta}
            onChange={onChange}
            placeholder="REC-001"
            required
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          ID Paciente
          <input
            type="number"
            name="id_paciente"
            value={form.id_paciente}
            onChange={onChange}
            placeholder="1"
            required
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          ID Profesional (Médico)
          <input
            type="number"
            name="id_profesional"
            value={form.id_profesional}
            onChange={onChange}
            placeholder="1"
            required
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          ID Medicamento
          <input
            type="number"
            name="id_medicamento"
            value={form.id_medicamento}
            onChange={onChange}
            placeholder="1"
            required
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          Cantidad
          <input
            type="number"
            min="1"
            name="cantidad"
            value={form.cantidad}
            onChange={onChange}
            style={inputStyle}
          />
        </label>

        <label style={{ ...labelStyle, gridColumn: '1 / -1' }}>
          Indicaciones
          <textarea
            rows={3}
            name="indicaciones"
            value={form.indicaciones}
            onChange={onChange}
            placeholder="Dosis, frecuencia y duración del tratamiento..."
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </label>

        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            type="submit"
            disabled={enviando}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: '#14b8a6',
              color: '#071314',
              fontWeight: 700,
              cursor: enviando ? 'not-allowed' : 'pointer',
              opacity: enviando ? 0.7 : 1,
            }}
          >
            {enviando ? 'Emitiendo...' : 'Emitir Receta'}
          </button>
        </div>
      </form>

      {estado && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: estado.ok
              ? 'rgba(20, 184, 166, 0.14)'
              : 'rgba(239, 68, 68, 0.14)',
            border: estado.ok
              ? '1px solid rgba(45, 212, 191, 0.4)'
              : '1px solid rgba(248, 113, 113, 0.4)',
            color: estado.ok ? '#5eead4' : '#fca5a5',
            fontSize: '0.9rem',
          }}
        >
          {estado.msg}
        </div>
      )}
    </section>
  );
}