const recetaModel = require('../models/recetaModel');

const ESTADOS_VALIDOS = [
  'EMITIDA',
  'PARCIAL',
  'DISPENSADA',
  'VENCIDA',
  'ANULADA',
];

async function listRecetas(req, res) {
  try {
    const rows = await recetaModel.getAllRecetas();
    return res.json(rows);
  } catch (error) {
    console.error('Error al listar recetas:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function showReceta(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de receta inválido' });
    }

    const row = await recetaModel.getRecetaById(id);
    if (!row) {
      return res.status(404).json({ error: 'Receta no encontrada' });
    }

    return res.json(row);
  } catch (error) {
    console.error('Error al obtener receta:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function storeReceta(req, res) {
  try {
    const {
      id_paciente,
      id_profesional,
      id_medicamento,
      codigo_receta,
      fecha_vencimiento,
      cantidad_prescripta,
      cantidad_retirada,
      posologia,
      estado,
    } = req.body;

    if (
      !id_paciente ||
      !id_profesional ||
      !id_medicamento ||
      !codigo_receta ||
      !fecha_vencimiento ||
      cantidad_prescripta === undefined ||
      !posologia
    ) {
      return res.status(400).json({
        error:
          'Faltan campos obligatorios (id_paciente, id_profesional, id_medicamento, codigo_receta, fecha_vencimiento, cantidad_prescripta, posologia)',
      });
    }

    const idPac = Number(id_paciente);
    const idProf = Number(id_profesional);
    const idMed = Number(id_medicamento);
    const cantPrescripta = Number(cantidad_prescripta);
    const cantRetirada =
      cantidad_retirada === undefined ? 0 : Number(cantidad_retirada);

    if (
      !Number.isInteger(idPac) ||
      idPac <= 0 ||
      !Number.isInteger(idProf) ||
      idProf <= 0 ||
      !Number.isInteger(idMed) ||
      idMed <= 0
    ) {
      return res.status(400).json({
        error:
          'Los IDs de paciente, profesional y medicamento deben ser enteros positivos',
      });
    }

    if (!Number.isInteger(cantPrescripta) || cantPrescripta <= 0) {
      return res
        .status(400)
        .json({ error: 'cantidad_prescripta debe ser un entero > 0' });
    }

    if (!Number.isInteger(cantRetirada) || cantRetirada < 0) {
      return res
        .status(400)
        .json({ error: 'cantidad_retirada debe ser un entero >= 0' });
    }

    if (cantRetirada > cantPrescripta) {
      return res.status(400).json({
        error: 'cantidad_retirada no puede superar a cantidad_prescripta',
      });
    }

    const fechaVenc = new Date(fecha_vencimiento);
    if (Number.isNaN(fechaVenc.getTime())) {
      return res.status(400).json({ error: 'fecha_vencimiento inválida' });
    }

    const estadoNormalizado =
      estado === undefined ? 'EMITIDA' : String(estado).trim().toUpperCase();
    if (!ESTADOS_VALIDOS.includes(estadoNormalizado)) {
      return res.status(400).json({
        error:
          'El estado debe ser EMITIDA, PARCIAL, DISPENSADA, VENCIDA o ANULADA',
      });
    }

    const created = await recetaModel.createReceta({
      id_paciente: idPac,
      id_profesional: idProf,
      id_medicamento: idMed,
      codigo_receta: String(codigo_receta).trim(),
      fecha_vencimiento: String(fecha_vencimiento).trim(),
      cantidad_prescripta: cantPrescripta,
      cantidad_retirada: cantRetirada,
      posologia: String(posologia).trim(),
      estado: estadoNormalizado,
    });

    return res.status(201).json(created);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    if (error.code === '23505') {
      return res.status(409).json({ error: 'El codigo_receta ya existe' });
    }
    if (error.code === '23503') {
      return res.status(400).json({
        error:
          'Alguna clave foránea (paciente, profesional o medicamento) no existe',
      });
    }
    if (error.code === '23514') {
      return res.status(400).json({
        error:
          'Los datos de la receta violan una restricción de integridad (fechas o cantidades)',
      });
    }
    console.error('Error al crear receta:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = {
  listRecetas,
  showReceta,
  storeReceta,
};