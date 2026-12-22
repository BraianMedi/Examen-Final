const dispensacionModel = require('../models/dispensacionModel');

function parseEsTitular(valor) {
  if (typeof valor === 'boolean') return valor;
  if (typeof valor === 'string') {
    const normalizado = valor.trim().toLowerCase();
    if (normalizado === 'false' || normalizado === '0') return false;
    if (normalizado === 'true' || normalizado === '1') return true;
  }
  return Boolean(valor);
}

async function listDispensaciones(req, res) {
  try {
    const rows = await dispensacionModel.getAllDispensaciones();
    return res.json(rows);
  } catch (error) {
    console.error('Error al listar dispensaciones:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function showDispensacion(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de dispensación inválido' });
    }

    const row = await dispensacionModel.getDispensacionById(id);
    if (!row) {
      return res.status(404).json({ error: 'Dispensación no encontrada' });
    }

    return res.json(row);
  } catch (error) {
    console.error('Error al obtener dispensación:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function storeDispensacion(req, res) {
  try {
    const {
      id_receta,
      id_lote,
      id_profesional,
      cantidad_entregada,
      dni_retira,
      es_titular,
    } = req.body;

    if (
      id_receta === undefined ||
      id_profesional === undefined ||
      cantidad_entregada === undefined ||
      !dni_retira
    ) {
      return res.status(400).json({
        error:
          'Faltan campos obligatorios (id_receta, id_profesional, cantidad_entregada, dni_retira)',
      });
    }

    const idRec = Number(id_receta);
    const idProf = Number(id_profesional);
    const cantidad = Number(cantidad_entregada);

    if (
      !Number.isInteger(idRec) ||
      idRec <= 0 ||
      !Number.isInteger(idProf) ||
      idProf <= 0
    ) {
      return res.status(400).json({
        error: 'Los IDs de receta y profesional deben ser enteros positivos',
      });
    }

    let idLote = null;
    if (id_lote !== undefined && id_lote !== null && id_lote !== '') {
      idLote = Number(id_lote);
      if (!Number.isInteger(idLote) || idLote <= 0) {
        return res.status(400).json({
          error: 'id_lote debe ser un entero positivo',
        });
      }
    }

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      return res
        .status(400)
        .json({ error: 'cantidad_entregada debe ser un entero > 0' });
    }

    const resultado = await dispensacionModel.createDispensacionTransaccional({
      id_receta: idRec,
      id_lote: idLote,
      id_profesional: idProf,
      cantidad_entregada: cantidad,
      dni_retira: String(dni_retira).trim(),
      es_titular: es_titular !== undefined ? parseEsTitular(es_titular) : true,
    });

    return res.status(201).json(resultado);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    if (error.code === '23503') {
      return res.status(400).json({
        error: 'Alguna clave foránea (receta, lote o profesional) no existe',
      });
    }
    console.error('Error al crear dispensación:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = {
  listDispensaciones,
  showDispensacion,
  storeDispensacion,
};