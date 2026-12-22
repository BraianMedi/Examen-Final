const loteModel = require('../models/loteModel');

const ESTADOS_VALIDOS = ['DISPONIBLE', 'AGOTADO', 'VENCIDO'];

async function listLotes(req, res) {
  try {
    const rows = await loteModel.getAllLotes();
    return res.json(rows);
  } catch (error) {
    console.error('Error al listar lotes:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function listLotesFEFO(req, res) {
  try {
    const rawId = req.query.id_medicamento ?? req.params.idMedicamento;
    const idMedicamento = Number(rawId);

    if (!Number.isInteger(idMedicamento) || idMedicamento <= 0) {
      return res.status(400).json({ error: 'ID de medicamento inválido' });
    }

    const rows = await loteModel.getLotesFEFO(idMedicamento);
    return res.json(rows);
  } catch (error) {
    console.error('Error al listar lotes FEFO:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function showLote(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de lote inválido' });
    }

    const row = await loteModel.getLoteById(id);
    if (!row) {
      return res.status(404).json({ error: 'Lote no encontrado' });
    }

    return res.json(row);
  } catch (error) {
    console.error('Error al obtener lote:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function storeLote(req, res) {
  try {
    const {
      id_medicamento,
      numero_lote,
      fecha_vencimiento,
      cantidad_disponible,
      estado,
    } = req.body;

    if (!id_medicamento || !numero_lote || !fecha_vencimiento) {
      return res.status(400).json({
        error:
          'Faltan campos obligatorios (id_medicamento, numero_lote, fecha_vencimiento)',
      });
    }

    const idMed = Number(id_medicamento);
    if (!Number.isInteger(idMed) || idMed <= 0) {
      return res.status(400).json({ error: 'id_medicamento inválido' });
    }

    const cantidad =
      cantidad_disponible === undefined ? 0 : Number(cantidad_disponible);
    if (!Number.isInteger(cantidad) || cantidad < 0) {
      return res
        .status(400)
        .json({ error: 'cantidad_disponible debe ser un entero >= 0' });
    }

    const estadoNormalizado =
      estado === undefined ? 'DISPONIBLE' : String(estado).trim().toUpperCase();
    if (!ESTADOS_VALIDOS.includes(estadoNormalizado)) {
      return res.status(400).json({
        error: 'El estado debe ser DISPONIBLE, AGOTADO o VENCIDO',
      });
    }

    const created = await loteModel.createLote({
      id_medicamento: idMed,
      numero_lote: String(numero_lote).trim(),
      fecha_vencimiento: String(fecha_vencimiento).trim(),
      cantidad_disponible: cantidad,
      estado: estadoNormalizado,
    });

    return res.status(201).json(created);
  } catch (error) {
    if (error.code === '23503') {
      return res.status(400).json({ error: 'El id_medicamento no existe' });
    }
    console.error('Error al crear lote:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = {
  listLotes,
  listLotesFEFO,
  showLote,
  storeLote,
};