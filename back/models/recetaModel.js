const pool = require('../config/db');

async function getAllRecetas() {
  const result = await pool.query(
    `SELECT id_receta, id_paciente, id_profesional, id_medicamento,
            codigo_receta, fecha_emision, fecha_vencimiento,
            cantidad_prescripta, cantidad_retirada, posologia, estado
     FROM recetas
     ORDER BY id_receta ASC`
  );
  return result.rows;
}

async function getRecetaById(id) {
  const result = await pool.query(
    `SELECT id_receta, id_paciente, id_profesional, id_medicamento,
            codigo_receta, fecha_emision, fecha_vencimiento,
            cantidad_prescripta, cantidad_retirada, posologia, estado
     FROM recetas
     WHERE id_receta = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function createReceta(data) {
  const {
    id_paciente,
    id_profesional,
    id_medicamento,
    codigo_receta,
    fecha_vencimiento,
    cantidad_prescripta,
    cantidad_retirada = 0,
    posologia,
    estado = 'EMITIDA',
  } = data;

  const result = await pool.query(
    `INSERT INTO recetas (
       id_paciente, id_profesional, id_medicamento, codigo_receta,
       fecha_vencimiento, cantidad_prescripta, cantidad_retirada,
       posologia, estado
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id_receta, id_paciente, id_profesional, id_medicamento,
               codigo_receta, fecha_emision, fecha_vencimiento,
               cantidad_prescripta, cantidad_retirada, posologia, estado`,
    [
      id_paciente,
      id_profesional,
      id_medicamento,
      codigo_receta,
      fecha_vencimiento,
      cantidad_prescripta,
      cantidad_retirada,
      posologia,
      estado,
    ]
  );
  return result.rows[0];
}

module.exports = {
  getAllRecetas,
  getRecetaById,
  createReceta,
};