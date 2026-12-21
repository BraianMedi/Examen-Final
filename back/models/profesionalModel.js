const pool = require('../config/db');

async function getAllProfesionales() {
  const result = await pool.query(
    `SELECT id_profesional, dni, matricula, nombre, apellido, rol, activo
     FROM profesionales
     ORDER BY id_profesional ASC`
  );
  return result.rows;
}

async function getProfesionalById(id) {
  const result = await pool.query(
    `SELECT id_profesional, dni, matricula, nombre, apellido, rol, activo
     FROM profesionales
     WHERE id_profesional = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function createProfesional(data) {
  const {
    dni,
    matricula,
    nombre,
    apellido,
    rol,
    activo = true,
  } = data;

  const result = await pool.query(
    `INSERT INTO profesionales (
       dni, matricula, nombre, apellido, rol, activo
     )
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id_profesional, dni, matricula, nombre, apellido, rol, activo`,
    [dni, matricula, nombre, apellido, rol, activo]
  );
  return result.rows[0];
}

module.exports = {
  getAllProfesionales,
  getProfesionalById,
  createProfesional,
};