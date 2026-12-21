const pool = require('../config/db');

async function getAllPacientes() {
  const result = await pool.query(
    `SELECT id_paciente, dni, nombre, apellido, fecha_nacimiento, historia_clinica, activo
     FROM pacientes
     ORDER BY id_paciente ASC`
  );
  return result.rows;
}

async function getPacienteById(id) {
  const result = await pool.query(
    `SELECT id_paciente, dni, nombre, apellido, fecha_nacimiento, historia_clinica, activo
     FROM pacientes
     WHERE id_paciente = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function createPaciente(data) {
  const {
    dni,
    nombre,
    apellido,
    fecha_nacimiento,
    historia_clinica,
    activo = true,
  } = data;

  const result = await pool.query(
    `INSERT INTO pacientes (
       dni, nombre, apellido, fecha_nacimiento, historia_clinica, activo
     )
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id_paciente, dni, nombre, apellido, fecha_nacimiento, historia_clinica, activo`,
    [dni, nombre, apellido, fecha_nacimiento, historia_clinica, activo]
  );
  return result.rows[0];
}

module.exports = {
  getAllPacientes,
  getPacienteById,
  createPaciente,
};