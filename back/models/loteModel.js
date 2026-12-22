const pool = require('../config/db');

async function getAllLotes() {
  const result = await pool.query(
    `SELECT id_lote, id_medicamento, numero_lote, fecha_vencimiento,
            cantidad_disponible, estado
     FROM lotes
     ORDER BY id_lote ASC`
  );
  return result.rows;
}

async function getLoteById(id) {
  const idNum = Number(id);
  if (!Number.isInteger(idNum) || idNum <= 0) {
    return null;
  }

  const result = await pool.query(
    `SELECT id_lote, id_medicamento, numero_lote, fecha_vencimiento,
            cantidad_disponible, estado
     FROM lotes
     WHERE id_lote = $1`,
    [idNum]
  );
  return result.rows[0] || null;
}

async function getLotesFEFO(idMedicamento) {
  const idNum = Number(idMedicamento);
  if (!Number.isInteger(idNum) || idNum <= 0) {
    return [];
  }

  const result = await pool.query(
    `SELECT id_lote, id_medicamento, numero_lote, fecha_vencimiento,
            cantidad_disponible, estado
     FROM lotes
     WHERE id_medicamento = $1
       AND estado = 'DISPONIBLE'
       AND cantidad_disponible > 0
       AND fecha_vencimiento >= CURRENT_DATE
     ORDER BY fecha_vencimiento ASC, id_lote ASC`,
    [idNum]
  );
  return result.rows;
}

async function createLote(data) {
  const {
    id_medicamento,
    numero_lote,
    fecha_vencimiento,
    cantidad_disponible = 0,
    estado = 'DISPONIBLE',
  } = data;

  const result = await pool.query(
    `INSERT INTO lotes (
       id_medicamento, numero_lote, fecha_vencimiento,
       cantidad_disponible, estado
     )
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id_lote, id_medicamento, numero_lote, fecha_vencimiento,
               cantidad_disponible, estado`,
    [
      id_medicamento,
      numero_lote,
      fecha_vencimiento,
      cantidad_disponible,
      estado,
    ]
  );
  return result.rows[0];
}

module.exports = {
  getAllLotes,
  getLoteById,
  getLotesFEFO,
  createLote,
};