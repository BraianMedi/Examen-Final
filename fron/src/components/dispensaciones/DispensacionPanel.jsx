import { useEffect, useState } from 'react';
import { crearDispensacion } from '../../api/dispensacionesApi';
import AlertBanner from '../common/AlertBanner';
import '../../styles/formulario.css';

const INITIAL_STATE = {
  id_receta: '',
  id_profesional: '',
  cantidad_entregada: '',
  dni_retira: '',
  es_titular: true,
};

const CAMPOS_NUMERICOS = new Set(['id_receta', 'id_profesional', 'cantidad_entregada']);

function bloquearNegativos(e) {
  if (['-', '+', 'e', 'E', '.', ','].includes(e.key)) {
    e.preventDefault();
  }
}

export default function DispensacionPanel({ recetaSeleccionada, onDispensacionExitosa }) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    if (!recetaSeleccionada) return;
    setForm((prev) => ({
      ...prev,
      id_receta: recetaSeleccionada.id_receta ?? recetaSeleccionada.id ?? '',
      cantidad_entregada: recetaSeleccionada.cantidad_prescripta ?? '',
    }));
  }, [recetaSeleccionada]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === 'checkbox') {
      setForm((prev) => ({ ...prev, [name]: checked }));
      return;
    }

    if (CAMPOS_NUMERICOS.has(name)) {
      if (value === '') {
        setForm((prev) => ({ ...prev, [name]: '' }));
        return;
      }
      const soloDigitos = value.replace(/\D/g, '');
      if (soloDigitos === '' || Number(soloDigitos) <= 0) {
        setForm((prev) => ({ ...prev, [name]: '' }));
        return;
      }
      setForm((prev) => ({ ...prev, [name]: String(Number(soloDigitos)) }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ type: '', message: '' });

    const idReceta = Number(form.id_receta);
    const idProfesional = Number(form.id_profesional);
    const cantidadEntregada = Number(form.cantidad_entregada);

    if (
      !Number.isInteger(idReceta) || idReceta <= 0 ||
      !Number.isInteger(idProfesional) || idProfesional <= 0 ||
      !Number.isInteger(cantidadEntregada) || cantidadEntregada <= 0
    ) {
      setAlert({
        type: 'error',
        message: 'ID de receta, ID de profesional y cantidad deben ser enteros positivos.',
      });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        id_receta: idReceta,
        id_profesional: idProfesional,
        cantidad_entregada: cantidadEntregada,
        dni_retira: form.dni_retira.trim(),
        es_titular: Boolean(form.es_titular),
      };

      const data = await crearDispensacion(payload);
      setAlert({
        type: 'success',
        message: `Dispensación registrada para la receta #${idReceta}.`,
      });
      setForm(INITIAL_STATE);

      if (onDispensacionExitosa) {
        onDispensacionExitosa(data);
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.message || 'No se pudo registrar la dispensación.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form-container" onSubmit={handleSubmit}>
      <h3>Registrar Dispensación (FEFO)</h3>

      <AlertBanner
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="form-group">
        <label htmlFor="id_receta">ID Receta</label>
        <input
          id="id_receta"
          type="number"
          name="id_receta"
          value={form.id_receta}
          onChange={handleChange}
          onKeyDown={bloquearNegativos}
          min="1"
          step="1"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="id_profesional">ID Profesional (Farmacéutico)</label>
        <input
          id="id_profesional"
          type="number"
          name="id_profesional"
          value={form.id_profesional}
          onChange={handleChange}
          onKeyDown={bloquearNegativos}
          min="1"
          step="1"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="cantidad_entregada">Cantidad Entregada</label>
        <input
          id="cantidad_entregada"
          type="number"
          name="cantidad_entregada"
          value={form.cantidad_entregada}
          onChange={handleChange}
          onKeyDown={bloquearNegativos}
          min="1"
          step="1"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="dni_retira">DNI de quien retira</label>
        <input
          id="dni_retira"
          type="text"
          name="dni_retira"
          value={form.dni_retira}
          onChange={handleChange}
          placeholder="Ej: 35123456"
          required
        />
      </div>

      <label className="form-group checkbox-group" htmlFor="es_titular">
        <input
          id="es_titular"
          type="checkbox"
          name="es_titular"
          checked={form.es_titular}
          onChange={handleChange}
        />
        Retira el titular de la receta
      </label>

      <button type="submit" className="btn-submit" disabled={loading}>
        {loading ? 'Dispensando...' : 'Confirmar Dispensación'}
      </button>
    </form>
  );
}