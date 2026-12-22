import { useState } from 'react';
import { crearReceta } from '../../api/recetasApi';
import AlertBanner from '../common/AlertBanner';

const INITIAL_STATE = {
  id_paciente: '',
  id_profesional: '',
  id_medicamento: '',
  codigo_receta: '',
  fecha_vencimiento: '',
  cantidad_prescripta: '',
  posologia: '',
};

export default function PrescripcionForm({ onRecetaCreada }) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ type: '', message: '' });

    const idPaciente = Number(form.id_paciente);
    const idProfesional = Number(form.id_profesional);
    const idMedicamento = Number(form.id_medicamento);
    const cantidadPrescripta = Number(form.cantidad_prescripta);

    if (
      !Number.isInteger(idPaciente) || idPaciente < 1 ||
      !Number.isInteger(idProfesional) || idProfesional < 1 ||
      !Number.isInteger(idMedicamento) || idMedicamento < 1
    ) {
      setAlert({
        type: 'error',
        message: 'Los IDs de paciente, profesional y medicamento deben ser números enteros mayores a 0.',
      });
      return;
    }

    if (!Number.isInteger(cantidadPrescripta) || cantidadPrescripta < 1) {
      setAlert({
        type: 'error',
        message: 'La cantidad prescripta debe ser un número entero mayor a 0.',
      });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...form,
        id_paciente: idPaciente,
        id_profesional: idProfesional,
        id_medicamento: idMedicamento,
        cantidad_prescripta: cantidadPrescripta,
      };

      const data = await crearReceta(payload);
      setAlert({
        type: 'success',
        message: `Receta ${form.codigo_receta} emitida correctamente.`,
      });
      setForm(INITIAL_STATE);

      if (onRecetaCreada) {
        onRecetaCreada(data);
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.message || 'No se pudo emitir la receta.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-container">
      <h3>Emitir Receta</h3>

      <AlertBanner
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="form-group">
        <label>ID Paciente</label>
        <input
          type="number"
          name="id_paciente"
          value={form.id_paciente}
          onChange={handleChange}
          min="1"
          step="1"
          required
        />
      </div>

      <div className="form-group">
        <label>ID Profesional (Médico)</label>
        <input
          type="number"
          name="id_profesional"
          value={form.id_profesional}
          onChange={handleChange}
          min="1"
          step="1"
          required
        />
      </div>

      <div className="form-group">
        <label>ID Medicamento</label>
        <input
          type="number"
          name="id_medicamento"
          value={form.id_medicamento}
          onChange={handleChange}
          min="1"
          step="1"
          required
        />
      </div>

      <div className="form-group">
        <label>Código de Receta</label>
        <input
          type="text"
          name="codigo_receta"
          value={form.codigo_receta}
          onChange={handleChange}
          placeholder="Ej: REC-001"
          required
        />
      </div>

      <div className="form-group">
        <label>Fecha de Vencimiento</label>
        <input
          type="date"
          name="fecha_vencimiento"
          value={form.fecha_vencimiento}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label>Cantidad Prescripta</label>
        <input
          type="number"
          name="cantidad_prescripta"
          value={form.cantidad_prescripta}
          onChange={handleChange}
          min="1"
          step="1"
          required
        />
      </div>

      <div className="form-group">
        <label>Posología</label>
        <textarea
          name="posologia"
          value={form.posologia}
          onChange={handleChange}
          placeholder="Ej: 1 comprimido cada 8 horas por 7 días"
          required
          rows={3}
        />
      </div>

      <button type="submit" className="btn-submit" disabled={loading}>
        {loading ? 'Emitiendo...' : 'Emitir Receta'}
      </button>
    </form>
  );
}