const profesionalModel = require('../models/profesionalModel');

const ROLES_VALIDOS = ['MEDICO', 'FARMACEUTICO'];

async function listProfesionales(req, res) {
  try {
    const rows = await profesionalModel.getAllProfesionales();
    return res.json(rows);
  } catch (error) {
    console.error('Error al listar profesionales:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function showProfesional(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de profesional inválido' });
    }

    const row = await profesionalModel.getProfesionalById(id);
    if (!row) {
      return res.status(404).json({ error: 'Profesional no encontrado' });
    }

    return res.json(row);
  } catch (error) {
    console.error('Error al obtener profesional:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function storeProfesional(req, res) {
  try {
    const { dni, matricula, nombre, apellido, rol, activo } = req.body;

    if (!dni || !matricula || !nombre || !apellido || !rol) {
      return res.status(400).json({
        error: 'Faltan campos obligatorios (dni, matricula, nombre, apellido, rol)',
      });
    }

    const rolNormalizado = String(rol).trim().toUpperCase();
    if (!ROLES_VALIDOS.includes(rolNormalizado)) {
      return res.status(400).json({
        error: 'El rol debe ser MEDICO o FARMACEUTICO',
      });
    }

    const created = await profesionalModel.createProfesional({
      dni: String(dni).trim(),
      matricula: String(matricula).trim(),
      nombre: String(nombre).trim(),
      apellido: String(apellido).trim(),
      rol: rolNormalizado,
      activo: activo !== undefined ? Boolean(activo) : true,
    });

    return res.status(201).json(created);
  } catch (error) {
    if (error.code === '23505') {
      return res
        .status(409)
        .json({ error: 'El DNI o la matrícula ya existen' });
    }
    console.error('Error al crear profesional:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = {
  listProfesionales,
  showProfesional,
  storeProfesional,
};