const pacienteModel = require('../models/pacienteModel');

async function listPacientes(req, res) {
  try {
    const rows = await pacienteModel.getAllPacientes();
    return res.json(rows);
  } catch (error) {
    console.error('Error al listar pacientes:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function showPaciente(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de paciente inválido' });
    }

    const row = await pacienteModel.getPacienteById(id);
    if (!row) {
      return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    return res.json(row);
  } catch (error) {
    console.error('Error al obtener paciente:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function storePaciente(req, res) {
  try {
    const {
      dni,
      nombre,
      apellido,
      fecha_nacimiento,
      historia_clinica,
      activo,
    } = req.body;

    if (!dni || !nombre || !apellido || !fecha_nacimiento || !historia_clinica) {
      return res.status(400).json({
        error:
          'Faltan campos obligatorios (dni, nombre, apellido, fecha_nacimiento, historia_clinica)',
      });
    }

    const created = await pacienteModel.createPaciente({
      dni: String(dni).trim(),
      nombre: String(nombre).trim(),
      apellido: String(apellido).trim(),
      fecha_nacimiento: String(fecha_nacimiento).trim(),
      historia_clinica: String(historia_clinica).trim(),
      activo: activo !== undefined ? Boolean(activo) : true,
    });

    return res.status(201).json(created);
  } catch (error) {
    if (error.code === '23505') {
      return res
        .status(409)
        .json({ error: 'El DNI o la historia_clinica ya existen' });
    }
    console.error('Error al crear paciente:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = {
  listPacientes,
  showPaciente,
  storePaciente,
};